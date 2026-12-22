import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        HuppioViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

final class HuppioViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(HuppioPlugin())
        #if DEBUG
        runCheck()
        #endif
    }

    #if DEBUG
    // Otomatik deneme (deneme/ios.mjs): verilen betik sayfada çalışır, sonucu Belgeler klasörüne yazılır. Mağaza sürümünde yoktur.
    private func runCheck() {
        guard let script = ProcessInfo.processInfo.environment["HUPPIO_DENEME"] else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 2) { [weak self] in
            guard let web = self?.webView else { return }
            // Açılış sayfası dile yönlendirir; betik ancak dil sayfası yüklenince çalışır.
            guard !web.isLoading, let path = web.url?.path, path.count > "/index.html".count, path.hasSuffix("/index.html") else {
                self?.runCheck()
                return
            }
            web.callAsyncJavaScript(script, arguments: [:], in: nil, in: .page) { result in
                let text: String
                switch result {
                case .success(let value): text = String(describing: value)
                case .failure(let error): text = "HATA \((error as NSError).userInfo)"
                }
                let file = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("deneme.txt")
                try? text.write(to: file, atomically: true, encoding: .utf8)
            }
        }
    }
    #endif
}
