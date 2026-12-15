
import Foundation
import AVFoundation
import CoreImage

let srcURL = URL(fileURLWithPath: CommandLine.arguments[1])
let dstURL = URL(fileURLWithPath: CommandLine.arguments[2])
let cropX = Int(CommandLine.arguments[3])!
let cropY = Int(CommandLine.arguments[4])!
let cropW = Int(CommandLine.arguments[5])! // even
let cropH = Int(CommandLine.arguments[6])! // even
let outW = Int(CommandLine.arguments[7])!  // even
let outH = Int(CommandLine.arguments[8])!  // even

let asset = AVURLAsset(url: srcURL)
guard let vTrack = asset.tracks(withMediaType: .video).first else {
  fputs("no video\n", stderr); exit(1)
}

try? FileManager.default.removeItem(at: dstURL)
guard let writer = try? AVAssetWriter(outputURL: dstURL, fileType: .mp4) else {
  fputs("writer fail\n", stderr); exit(1)
}

let videoSettings: [String: Any] = [
  AVVideoCodecKey: AVVideoCodecType.h264,
  AVVideoWidthKey: outW,
  AVVideoHeightKey: outH,
  AVVideoCompressionPropertiesKey: [
    AVVideoAverageBitRateKey: 1_800_000,
    AVVideoProfileLevelKey: AVVideoProfileLevelH264MainAutoLevel,
    AVVideoMaxKeyFrameIntervalKey: 30,
    AVVideoAllowFrameReorderingKey: false,
  ] as [String: Any],
]
let writerInput = AVAssetWriterInput(mediaType: .video, outputSettings: videoSettings)
writerInput.expectsMediaDataInRealTime = false

let adaptorAttrs: [String: Any] = [
  kCVPixelBufferPixelFormatTypeKey as String: Int(kCVPixelFormatType_32BGRA),
  kCVPixelBufferWidthKey as String: outW,
  kCVPixelBufferHeightKey as String: outH,
]
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: writerInput, sourcePixelBufferAttributes: adaptorAttrs)
writer.add(writerInput)

// optional audio
var audioInput: AVAssetWriterInput? = nil
if let aTrack = asset.tracks(withMediaType: .audio).first {
  let aSettings: [String: Any] = [
    AVFormatIDKey: kAudioFormatMPEG4AAC,
    AVSampleRateKey: 44100,
    AVNumberOfChannelsKey: 2,
    AVEncoderBitRateKey: 128000,
  ]
  let ai = AVAssetWriterInput(mediaType: .audio, outputSettings: aSettings)
  ai.expectsMediaDataInRealTime = false
  if writer.canAdd(ai) {
    writer.add(ai)
    audioInput = ai
  }
}

let reader = try AVAssetReader(asset: asset)
let readerOutputSettings: [String: Any] = [
  kCVPixelBufferPixelFormatTypeKey as String: Int(kCVPixelFormatType_32BGRA)
]
let readerVideo = AVAssetReaderTrackOutput(track: vTrack, outputSettings: readerOutputSettings)
readerVideo.alwaysCopiesSampleData = false
reader.add(readerVideo)

var readerAudio: AVAssetReaderTrackOutput? = nil
if let aTrack = asset.tracks(withMediaType: .audio).first, audioInput != nil {
  let ra = AVAssetReaderTrackOutput(track: aTrack, outputSettings: [
    AVFormatIDKey: kAudioFormatLinearPCM,
    AVLinearPCMIsFloatKey: false,
    AVLinearPCMBitDepthKey: 16,
    AVLinearPCMIsBigEndianKey: false,
    AVLinearPCMIsNonInterleaved: false,
  ])
  ra.alwaysCopiesSampleData = false
  if reader.canAdd(ra) {
    reader.add(ra)
    readerAudio = ra
  }
}

writer.startWriting()
reader.startReading()
writer.startSession(atSourceTime: .zero)

let ciContext = CIContext(options: [CIContextOption.useSoftwareRenderer: false])
let scaleX = CGFloat(outW) / CGFloat(cropW)
let scaleY = CGFloat(outH) / CGFloat(cropH)

let videoDone = DispatchSemaphore(value: 0)
writerInput.requestMediaDataWhenReady(on: DispatchQueue(label: "video")) {
  while writerInput.isReadyForMoreMediaData {
    if reader.status == .failed {
      fputs("reader failed \(String(describing: reader.error))\n", stderr)
      writerInput.markAsFinished(); videoDone.signal(); return
    }
    guard let sample = readerVideo.copyNextSampleBuffer() else {
      writerInput.markAsFinished(); videoDone.signal(); return
    }
    guard let pb = CMSampleBufferGetImageBuffer(sample) else { continue }
    let pts = CMSampleBufferGetPresentationTimeStamp(sample)
    var ci = CIImage(cvPixelBuffer: pb)
    // Crop then scale
    let cropped = ci.cropped(to: CGRect(x: cropX, y: CGFloat(Int(ci.extent.height) - cropY - cropH), width: cropW, height: cropH))
    // CIImage crop keeps origin — translate back to 0,0
    let translated = cropped.transformed(by: CGAffineTransform(translationX: -cropped.extent.origin.x, y: -cropped.extent.origin.y))
    let scaled = translated.transformed(by: CGAffineTransform(scaleX: scaleX, y: scaleY))

    var outBuf: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &outBuf)
    guard let out = outBuf else { continue }
    ciContext.render(scaled, to: out, bounds: CGRect(x: 0, y: 0, width: outW, height: outH), colorSpace: CGColorSpaceCreateDeviceRGB())
    adaptor.append(out, withPresentationTime: pts)
  }
}

let audioDone = DispatchSemaphore(value: 0)
if let audioInput, let readerAudio {
  audioInput.requestMediaDataWhenReady(on: DispatchQueue(label: "audio")) {
    while audioInput.isReadyForMoreMediaData {
      guard let sample = readerAudio.copyNextSampleBuffer() else {
        audioInput.markAsFinished(); audioDone.signal(); return
      }
      audioInput.append(sample)
    }
  }
} else {
  audioDone.signal()
}

videoDone.wait()
audioDone.wait()
writer.finishWriting {
  if let err = writer.error { fputs("writer error \(err)\n", stderr) }
  print("status \(writer.status.rawValue) path \(dstURL.path)")
}
// wait finish
while writer.status == .writing { Thread.sleep(forTimeInterval: 0.05) }
if writer.status != .completed { exit(1) }
