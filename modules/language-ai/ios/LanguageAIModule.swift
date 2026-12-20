import ExpoModulesCore
import Foundation
import SwiftUI
import UIKit

#if canImport(Translation)
import Translation
#endif

#if canImport(FoundationModels)
import FoundationModels
#endif

// Sprach-Werkzeuge für den Sprachmodus von Memo-Me - komplett auf dem Gerät:
// - Übersetzung über Apples Übersetzen-Framework (Sprachpakete liegen lokal)
// - Wortkarten und Lerngeschichten über Apples On-Device-Sprachmodell
//   (Foundation Models / Apple Intelligence)
// - Umschrift (z. B. Kyrillisch -> Lateinisch) über ICU-Transformationen
// Es gibt keinen Server und keine API-Kosten.

internal final class FeatureUnavailableException: GenericException<String> {
  override var reason: String {
    "Funktion auf diesem Gerät nicht verfügbar: \(param)"
  }
}

internal final class TranslationFailedException: GenericException<String> {
  override var reason: String {
    "Übersetzung fehlgeschlagen: \(param)"
  }
}

internal final class GenerationFailedException: GenericException<String> {
  override var reason: String {
    "KI-Antwort fehlgeschlagen: \(param)"
  }
}

// MARK: - Strukturierte KI-Antworten (Guided Generation)

#if canImport(FoundationModels)
@available(iOS 26.0, *)
@Generable
struct WordCardResult {
  @Guide(description: "True if the word names a concrete, visible thing or place that a language learner can point at in a photo (like dog, beach, bicycle). False for abstract categories (like structure, outdoor, material, adult).")
  var isConcreteThing: Bool

  @Guide(description: "The word as a natural, common English noun in singular, lowercase, without article. Replace underscores with spaces.")
  var englishWord: String

  @Guide(description: "One short, simple English example sentence (CEFR level A1-A2, max 10 words) that uses the noun.")
  var exampleSentence: String
}

@available(iOS 26.0, *)
@Generable
struct StoryPart {
  @Guide(description: "Zero-based index of the photo this part belongs to.")
  var photoIndex: Int

  @Guide(description: "One or two short, simple English sentences (CEFR level A2) about this photo.")
  var text: String
}

@available(iOS 26.0, *)
@Generable
struct StoryResult {
  @Guide(description: "A short, warm title for the story, max 6 words.")
  var title: String

  @Guide(description: "Exactly one part per photo, in the order of the photos.")
  var parts: [StoryPart]
}
#endif

// MARK: - Unsichtbare SwiftUI-Ansicht, um Sprachpakete herunterzuladen

// Das Herunterladen von Übersetzungs-Sprachpaketen fragt Apple nur über eine
// SwiftUI-Ansicht (.translationTask) ab. Diese Ansicht ist unsichtbar und
// zeigt lediglich das System-Fenster "Sprachen laden" an.
#if canImport(Translation)
@available(iOS 18.0, *)
private struct LanguageDownloadView: View {
  let configuration: TranslationSession.Configuration
  let onFinish: (Bool) -> Void

  var body: some View {
    Color.clear
      .translationTask(configuration) { session in
        do {
          try await session.prepareTranslation()
          onFinish(true)
        } catch {
          onFinish(false)
        }
      }
  }
}
#endif

public class LanguageAIModule: Module {
  public func definition() -> ModuleDefinition {
    Name("LanguageAI")

    // Liefert, welche KI-/Übersetzungsfunktionen auf diesem Gerät gehen.
    AsyncFunction("getModelAvailability") { () -> String in
      #if canImport(FoundationModels)
      if #available(iOS 26.0, *) {
        switch SystemLanguageModel.default.availability {
        case .available:
          return "available"
        case .unavailable(let reason):
          switch reason {
          case .deviceNotEligible:
            return "deviceNotEligible"
          case .appleIntelligenceNotEnabled:
            return "appleIntelligenceNotEnabled"
          case .modelNotReady:
            return "modelNotReady"
          @unknown default:
            return "unavailable"
          }
        }
      }
      #endif
      return "unsupported"
    }

    // Status eines Übersetzungs-Sprachpaars:
    // "installed" (sofort nutzbar), "supported" (muss geladen werden),
    // "unsupported" (Paar gibt es nicht) oder "unavailable" (iOS zu alt).
    AsyncFunction("getTranslationStatus") { (from: String, to: String) async -> String in
      #if canImport(Translation)
      if #available(iOS 18.0, *) {
        let availability = LanguageAvailability()
        let status = await availability.status(
          from: Locale.Language(identifier: from),
          to: Locale.Language(identifier: to)
        )
        switch status {
        case .installed:
          return "installed"
        case .supported:
          return "supported"
        case .unsupported:
          return "unsupported"
        @unknown default:
          return "unsupported"
        }
      }
      #endif
      return "unavailable"
    }

    // Öffnet das System-Fenster zum Laden der Sprachpakete für ein Paar.
    AsyncFunction("downloadLanguages") { (from: String, to: String, promise: Promise) in
      #if canImport(Translation)
      if #available(iOS 18.0, *) {
        guard let presenter = self.appContext?.utilities?.currentViewController() else {
          promise.resolve(false)
          return
        }

        var hostingController: UIHostingController<LanguageDownloadView>?
        var finished = false
        let configuration = TranslationSession.Configuration(
          source: Locale.Language(identifier: from),
          target: Locale.Language(identifier: to)
        )
        let view = LanguageDownloadView(configuration: configuration) { success in
          DispatchQueue.main.async {
            guard !finished else { return }
            finished = true
            hostingController?.dismiss(animated: false)
            promise.resolve(success)
          }
        }

        let controller = UIHostingController(rootView: view)
        controller.view.backgroundColor = .clear
        controller.modalPresentationStyle = .overFullScreen
        hostingController = controller
        presenter.present(controller, animated: false)
        return
      }
      #endif
      promise.resolve(false)
    }
    .runOnQueue(.main)

    // Übersetzt mehrere Texte auf einmal - komplett auf dem Gerät. Die
    // Sprachpakete müssen installiert sein (siehe getTranslationStatus).
    AsyncFunction("translate") { (texts: [String], from: String, to: String) async throws -> [String] in
      if texts.isEmpty { return [] }
      if from == to { return texts }

      #if canImport(Translation)
      if #available(iOS 26.4, *) {
        let session = TranslationSession(
          installedSource: Locale.Language(identifier: from),
          target: Locale.Language(identifier: to)
        )
        let requests = texts.enumerated().map { index, text in
          TranslationSession.Request(sourceText: text, clientIdentifier: String(index))
        }
        do {
          let responses = try await session.translations(from: requests)
          var results = texts
          for response in responses {
            if let identifier = response.clientIdentifier, let index = Int(identifier), index < results.count {
              results[index] = response.targetText
            }
          }
          return results
        } catch {
          throw TranslationFailedException(error.localizedDescription)
        }
      }
      #endif
      throw FeatureUnavailableException("Übersetzung")
    }

    // Lateinische Umschrift, z. B. "собака" -> "sobaka".
    Function("transliterate") { (text: String) -> String in
      let latin = text.applyingTransform(.toLatin, reverse: false) ?? text
      return latin
    }

    // Erstellt aus einem erkannten Bild-Label eine Wortkarte auf Englisch.
    AsyncFunction("generateWordCard") { (label: String) async throws -> [String: Any] in
      #if canImport(FoundationModels)
      if #available(iOS 26.0, *) {
        guard case .available = SystemLanguageModel.default.availability else {
          throw FeatureUnavailableException("Apple Intelligence")
        }
        let session = LanguageModelSession(
          instructions: "You help German speakers learn vocabulary from their own photos. Answer briefly and use simple, everyday English."
        )
        do {
          let response = try await session.respond(
            to: "The photo recognizer found this label: \"\(label)\". Create a vocabulary card for it.",
            generating: WordCardResult.self
          )
          let card = response.content
          return [
            "isConcreteThing": card.isConcreteThing,
            "englishWord": card.englishWord,
            "exampleSentence": card.exampleSentence,
          ]
        } catch {
          throw GenerationFailedException(error.localizedDescription)
        }
      }
      #endif
      throw FeatureUnavailableException("Apple Intelligence")
    }

    // Schreibt eine kurze Lerngeschichte (Englisch) zu mehreren Fotos.
    // `photoContextJson` ist eine JSON-Liste mit je einem Eintrag pro Foto
    // (Wörter, Ort, Datum, eigene Erinnerung).
    AsyncFunction("generateStory") { (photoContextJson: String, level: String) async throws -> [String: Any] in
      #if canImport(FoundationModels)
      if #available(iOS 26.0, *) {
        guard case .available = SystemLanguageModel.default.availability else {
          throw FeatureUnavailableException("Apple Intelligence")
        }
        let session = LanguageModelSession(
          instructions: """
          You write short, friendly learning stories for a German speaker who is learning a language. \
          The story is about the learner's own photos, told in the second person ("you"). \
          Use simple English at CEFR level \(level). Use the given words naturally. \
          Never invent names of people. Keep every part short.
          """
        )
        do {
          let response = try await session.respond(
            to: "Here are the photos as JSON, in order:\n\(photoContextJson)\nWrite the story.",
            generating: StoryResult.self
          )
          let story = response.content
          return [
            "title": story.title,
            "parts": story.parts.map { ["photoIndex": $0.photoIndex, "text": $0.text] },
          ]
        } catch {
          throw GenerationFailedException(error.localizedDescription)
        }
      }
      #endif
      throw FeatureUnavailableException("Apple Intelligence")
    }
  }
}
