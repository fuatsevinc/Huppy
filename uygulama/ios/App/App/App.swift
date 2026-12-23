import SwiftUI
import Capacitor

// Çentik ve ana ekran çizgisinin arkasındaki renk: sayfada sarı, oyunda koyu. HuppioPlugin.frame değiştirir.
final class Frame: ObservableObject {
    static let shared = Frame()
    @Published var dark = false
}

@main
struct CapacitorApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate
    @ObservedObject private var frame = Frame.shared

    var body: some Scene {
        WindowGroup {
            ZStack {
                (frame.dark ? Color(red: 13 / 255, green: 10 / 255, blue: 22 / 255) : Color(red: 1, green: 203 / 255, blue: 46 / 255))
                    .ignoresSafeArea()
                CapacitorView()
                    .ignoresSafeArea(.keyboard)
            }
            .preferredColorScheme(frame.dark ? .dark : .light)
        }
    }
}
