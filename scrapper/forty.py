import requests
from bs4 import BeautifulSoup
import json
import re

books = [{"link": "/forty", "file_name": "forty.json"}]

def fix_text(text) :
    text = text.strip()
    text = text.replace(" \n", " ")
    text = re.sub(r"^<p>", "", text)
    text = re.sub(r"</p>$", "", text)    
    text = re.sub(r"^<i>", "", text)
    text = re.sub(r"</i>$", "", text)    
    text = re.sub(r'\s+', ' ', text)                

    return text

def parse_book_details(book) :
    url = 'https://sunnah.com' + book["link"]
    book_contents = []

    response = requests.get(url)
    if response.status_code == 200:
        response.encoding = 'utf-8'        

        book_contents = []
        book_content_idx = 0

        soup = BeautifulSoup(response.content, 'html.parser')
        hadith_containers = soup.find_all(class_='hadithTextContainers')
        for hadith_container in hadith_containers:
            hadith_title = ""
            hadith_details = ""

            #get english content
            english_container = hadith_container.find('div', class_='englishcontainer')

            hadith_title_container = english_container.find('div', class_='hadith_narrated')
            if hadith_title_container is not None:
                hadith_title = hadith_title_container.get_text().strip()

            hadith_details_container = english_container.find('div', class_='text_details')
            if hadith_details_container is not None:
                hadith_details = hadith_details_container.get_text().strip()
            english_content = hadith_title + (" " if len(hadith_title) > 0 else "") + hadith_details

            #get arabic content
            arabic_container = hadith_container.find('div', class_='arabic_hadith_full arabic')
            arabic_content = arabic_container.get_text().strip()

            book_content_idx += 1
            book_contents.append({"volume": -1, "book": book["book"], "number": book_content_idx, "content": fix_text(english_content), "content_arabic": fix_text(arabic_content)})
    else:
        print('Failed to retrieve the webpage')    

    return book_contents        

for book in books :
    url = 'https://sunnah.com' + book["link"]

    response = requests.get(url)
    if response.status_code == 200:
        response.encoding = 'utf-8'        

        soup = BeautifulSoup(response.content, 'html.parser')
        titles = soup.find_all(class_='book_title')
        for title in titles:
            link = title.find_all("a")[0]
            book_link = link.get('href')
            title_number = link.find('div', class_='book_number title_number').get_text()
            english_name = link.find('div', class_='english english_book_name').get_text()
            arabic_name = link.find('div', class_='arabic arabic_book_name').get_text()
            if len(english_name) == 0 or len(arabic_name) == 0:
                continue
            
            filename = re.sub(r'[^a-z]', '', book_link)

            book_list = []
            book_contents = {}

            book_list.append({"book": 1, "volumn": -1, "name": fix_text(english_name), "name_arabic": fix_text(arabic_name), "link": book_link})

            for each_book_list in book_list:
                book_contents[each_book_list["name"]] = parse_book_details(each_book_list)

            final_data = {"list": [{key: value for key, value in d.items() if key != 'link'} for d in book_list], "contents": book_contents}
            with open(filename + ".json", 'w', encoding='utf-8') as f:
                json.dump(final_data, f)   

    else:
        print('Failed to retrieve the webpage')