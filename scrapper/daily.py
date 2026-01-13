import random
import json

books = ["bukhari.json", "muslim.json", "dawood.json", "tirmidhi.json", "nasai.json", "majah.json"]

total_hadiths = []
for index, book in enumerate(books):
    with open(book, 'r') as file:
        json_data = json.load(file)

    contents = json_data["contents"]
    for each_book in contents:
        for hadith in contents[each_book] :
            total_hadiths.append({"bid": index, "volume": hadith["volume"], "book": hadith["book"], "number": hadith["number"], "content": hadith["content"], "content_arabic": hadith["content_arabic"]})

daily_list = random.sample(total_hadiths, 365)

with open('daily.json', 'w', encoding='utf-8') as f:
    json.dump(daily_list, f)   
