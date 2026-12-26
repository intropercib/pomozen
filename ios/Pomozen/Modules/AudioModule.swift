import AVFoundation
import Foundation

@objc(AudioModule)
class AudioModule: NSObject {
    private var player: AVAudioPlayer?
    private var currentVolume: Float = 0.6

    @objc func playLoop(_ options: NSDictionary) {
        guard let assetPath = options["assetPath"] as? String else { return }
        if let vol = options["volume"] as? Double {
            currentVolume = Float(max(0.0, min(1.0, vol)))
        }
        let filename = (assetPath as NSString).lastPathComponent
        let name = (filename as NSString).deletingPathExtension
        let ext = (filename as NSString).pathExtension
        guard let url = Bundle.main.url(forResource: name, withExtension: ext) else { return }

        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
        try? AVAudioSession.sharedInstance().setActive(true)

        player?.stop()
        player = try? AVAudioPlayer(contentsOf: url)
        player?.numberOfLoops = -1
        player?.volume = currentVolume
        player?.prepareToPlay()
        player?.play()
    }

    @objc func setVolume(_ volume: Double) {
        currentVolume = Float(max(0.0, min(1.0, volume)))
        player?.volume = currentVolume
    }

    @objc func pause() {
        player?.pause()
    }
}
