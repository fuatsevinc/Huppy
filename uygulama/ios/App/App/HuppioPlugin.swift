import Foundation
import Photos
import Capacitor

// Oyunda çekilen videoyu fotoğraflara ekler. JavaScript tarafı: uygulama/kaynak/uygulama.js
@objc(HuppioPlugin)
public class HuppioPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "HuppioPlugin"
    public let jsName = "Huppio"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "write", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "save", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "frame", returnType: CAPPluginReturnPromise)
    ]

    private let folder = FileManager.default.temporaryDirectory.appendingPathComponent("video", isDirectory: true)

    private func file(_ call: CAPPluginCall) -> URL? {
        guard let name = call.getString("name"), name.range(of: "^[A-Za-z0-9_-]+\\.(mp4|webm)$", options: .regularExpression) != nil else { return nil }
        return folder.appendingPathComponent(name)
    }

    @objc func write(_ call: CAPPluginCall) {
        guard let file = file(call), let data = Data(base64Encoded: call.getString("data") ?? "") else {
            call.reject("Video yazılamadı")
            return
        }
        do {
            if call.getBool("first") ?? false {
                try? FileManager.default.removeItem(at: folder)
                try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
                try data.write(to: file)
            } else {
                let handle = try FileHandle(forWritingTo: file)
                defer { try? handle.close() }
                try handle.seekToEnd()
                try handle.write(contentsOf: data)
            }
            call.resolve()
        } catch {
            call.reject("Video yazılamadı", nil, error)
        }
    }

    @objc func save(_ call: CAPPluginCall) {
        guard let file = file(call) else {
            call.reject("Geçersiz dosya adı")
            return
        }
        PHPhotoLibrary.requestAuthorization(for: .addOnly) { status in
            guard status == .authorized || status == .limited else {
                call.reject("İzin verilmedi")
                return
            }
            PHPhotoLibrary.shared().performChanges({
                PHAssetCreationRequest.forAsset().addResource(with: .video, fileURL: file, options: nil)
            }, completionHandler: { done, error in
                if done { call.resolve() } else { call.reject("Video kaydedilemedi", nil, error) }
            })
        }
    }

    @objc func frame(_ call: CAPPluginCall) {
        let dark = call.getBool("dark") ?? false
        DispatchQueue.main.async {
            Frame.shared.dark = dark
            call.resolve()
        }
    }
}
