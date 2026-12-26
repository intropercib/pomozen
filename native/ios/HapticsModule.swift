import UIKit

@objc(HapticsModule)
class HapticsModule: NSObject {
    @objc func impact(_ style: String?) {
        DispatchQueue.main.async {
            let feedbackStyle: UIImpactFeedbackGenerator.FeedbackStyle =
                (style == "heavy") ? .heavy : .light
            let generator = UIImpactFeedbackGenerator(style: feedbackStyle)
            generator.prepare()
            generator.impactOccurred()
        }
    }
}
