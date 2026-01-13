//
//  hadithWidget.swift
//  hadithWidget
//
//  Created by мак on 13.02.2024.
//

import WidgetKit
import SwiftUI
import Intents

struct WidgetData: Decodable {
  var timestamp: Int
  var hadiths: [Hadith]
}

struct Hadith : Decodable {
  var bookInfo: String
  var content: String
}

struct Provider: IntentTimelineProvider {
   func placeholder(in context: Context) -> SimpleEntry {
     SimpleEntry(date: Date(), configuration: ConfigurationIntent(), title: "Placeholder", text: "Placeholder")
  }
  
  func getSnapshot(for configuration: ConfigurationIntent, in context: Context, completion: @escaping (SimpleEntry) -> ()) {
    let entry = SimpleEntry(date: Date(), configuration: configuration, title: "Sahih Bukhari, 1.1", text: "Narrated `Umar bin Al−Khattab: I heard Allah's Apostle saying, \"Deeds (their correctness and rewards) depend upon intentions, and every person gets but what he has intended. So whoever emigrated for worldly benefits, or for a woman to marry, his emigration is for what he emigrated for.\"")
      completion(entry)
  }
  
   func getTimeline(for configuration: ConfigurationIntent, in context: Context, completion: @escaping (Timeline<SimpleEntry>) -> Void) {
     let userDefaults = UserDefaults.init(suiteName: "group.hadithWidget")
     if userDefaults != nil {
       let entryDate = Date()
       if let savedData = userDefaults!.value(forKey: "widgetKey") as? String {
           let decoder = JSONDecoder()
           let data = savedData.data(using: .utf8)
           if let parsedData = try? decoder.decode(WidgetData.self, from: data!) {
             let msDiff = Int(entryDate.timeIntervalSince1970 * 1000) - parsedData.timestamp
             let dayNumber = Int(floor(Double(msDiff) / Double(1000 * 60 * 60 * 24)))

             let nextRefresh = Calendar.current.date(byAdding: .minute, value: 5, to: entryDate)!
             let entry = SimpleEntry(date: nextRefresh, configuration: configuration, title: parsedData.hadiths[dayNumber].bookInfo, text: parsedData.hadiths[dayNumber].content)
             let timeline = Timeline(entries: [entry], policy: .atEnd)
             completion(timeline)
           } else {
               print("Could not parse data")
           }
       } else {
           let nextRefresh = Calendar.current.date(byAdding: .minute, value: 5, to: entryDate)!
         let entry = SimpleEntry(date: nextRefresh, configuration: configuration, title: "No data set", text: "No data set")
           let timeline = Timeline(entries: [entry], policy: .atEnd)
           completion(timeline)
       }
     }
  }
}

struct SimpleEntry: TimelineEntry {
  let date: Date
  let configuration: ConfigurationIntent
  let title: String
  let text: String
}

struct ActivityViewController: UIViewControllerRepresentable {
    var activityItems: [Any]
    
    func makeUIViewController(context: Context) -> UIActivityViewController {
        let activityViewController = UIActivityViewController(activityItems: activityItems, applicationActivities: nil)
        return activityViewController
    }
    
    func updateUIViewController(_ uiViewController: UIActivityViewController, context: Context) {
        // Update the view controller if needed
    }
}

struct hadithWidgetEntryView : View {
    var entry: Provider.Entry
    @Environment(\.widgetFamily) var widgetFamily
    @State private var isShowingActivityView = false
  
    func getBackgroundImage() -> String {
      let hour = Calendar.current.component(.hour, from: Date())

      var bgImageName = "morning"
      if (hour < 12) {
        bgImageName = "morning"
      } else if (hour < 18) {
        bgImageName = "afternoon"
      } else {
        bgImageName = "evening"
      }
      
      return bgImageName
    }
  
    var body: some View {
      switch widgetFamily {
      case .accessoryCircular, .accessoryInline, .accessoryRectangular:
        LockScreenWidget(entry: entry)
      case .systemSmall:
        LinearGradient(gradient: Gradient(colors: [Color("color_top"), Color("color_medium"), Color("color_bottom")]), startPoint: .top, endPoint: .bottom)
          .edgesIgnoringSafeArea(.vertical)
          .overlay(
            VStack {
              Link(destination: URL(string: "thedailyhadith://main/daily")!) {
                Text(entry.text)
                  .font(.custom("Lora", size: 14))
                  .shadow(color: .black, radius: 1, x: 1.0, y: 1.0)
                  .foregroundColor(.white)
              }
            }.padding(12)
          )
      default:
        LinearGradient(gradient: Gradient(colors: [Color("color_top"), Color("color_medium"), Color("color_bottom")]), startPoint: .top, endPoint: .bottom)
          .edgesIgnoringSafeArea(.vertical)
          .overlay(
            VStack(alignment: .leading) {
              HStack {
                Image("logo")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 32.0, height: 32.0)
                VStack(alignment: .leading) {
                  Text("HADITH OF THE DAY")
                    .font(.custom("Lora", size: 12))
                    .shadow(color: .black, radius: 1, x: 1.0, y: 1.0)
                    .foregroundColor(.white)
                  Text(entry.title)
                    .font(.custom("Lora", size: 15))
                    .shadow(color: .black, radius: 1, x: 1.0, y: 1.0)
                    .foregroundColor(.white)
                }
                Spacer()
                HStack(spacing: 16) {
                  Link(destination: URL(string: "thedailyhadith://main/share")!) {
                    Image("share")
                      .resizable()
                      .scaledToFit()
                      .frame(width: 20.0, height: 20.0)
                  }
                  Link(destination: URL(string: "thedailyhadith://main/fav")!) {
                    Image("favorite")
                      .resizable()
                      .scaledToFit()
                      .frame(width: 20.0, height: 20.0)
                  }
                }
              }
              Link(destination: URL(string: "thedailyhadith://main/daily")!) {
                Text(entry.text)
                  .font(.custom("Lora", size: 15))
                  .shadow(color: .black, radius: 1, x: 1.0, y: 1.0)
                  .foregroundColor(.white)
              }
              Spacer()
            }.padding(20)
          )
      }
    }
}

struct LockScreenWidget : View {
    let entry: Provider.Entry

    @Environment(\.widgetFamily) var widgetType
    var body: some View {
      switch widgetType {
      case .accessoryInline:
        Link(destination: URL(string: "thedailyhadith://main/daily")!) {
          Text(entry.text)
            .font(.custom("Lora", size: 13))
            .shadow(color: .black, radius: 1, x: 1.0, y: 1.0)
            .foregroundColor(.white)
        }
      case .accessoryCircular:
        GeometryReader { geometry in
            VStack (alignment: .leading) {
                VStack(alignment: .leading,spacing: 0) {
                  Image("logo")
                      .resizable()
                      .scaledToFit()
                      .frame(width: geometry.size.width, height: geometry.size.height)
                }
                .padding(0)
            }
        }
      case .accessoryRectangular:
        GeometryReader { geometry in
            VStack (alignment: .leading) {
                VStack(alignment: .leading,spacing: 0) {
                  Link(destination: URL(string: "thedailyhadith://main/daily")!) {
                    Text(entry.text)
                      .font(.custom("Lora", size: 13))
                      .shadow(color: .black, radius: 1, x: 1.0, y: 1.0)
                      .foregroundColor(.white)
                  }
                }
                .padding(0)
            }
        }
      default:
          Text("No Data Available")
      }
    }
}

struct hadithWidget: Widget {
    let kind: String = "hadithWidget"
    private let supportedFamilies: [WidgetFamily] = {
        if #available(iOSApplicationExtension 16.0, *) {
            return [.systemSmall, .systemMedium, .systemLarge, .accessoryInline, .accessoryCircular, .accessoryRectangular]
        } else {
            return [.systemSmall, .systemMedium, .systemLarge]
        }
    }()
  
    var body: some WidgetConfiguration {
        IntentConfiguration(kind: kind, intent: ConfigurationIntent.self, provider: Provider()) { entry in
            hadithWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("My Widget")
        .description("This is an example widget.")
        .supportedFamilies(supportedFamilies)
    }
}

struct hadithWidget_Previews: PreviewProvider {
    static var previews: some View {
      hadithWidgetEntryView(entry: SimpleEntry(date: Date(), configuration: ConfigurationIntent(), title: "Widget preview", text: "Widget preview"))
            .previewContext(WidgetPreviewContext(family: .systemSmall))
    }
}
