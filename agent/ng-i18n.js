
/* ===== EN | বাংলা language switch — English by default =====
   Translates all UI text (login, lobby, wallet, buttons, categories,
   game screens and dynamic toasts/banners). Game tile names carry
   data-bn/data-en and are handled by setLang above. */
(function(){
"use strict";
var PAIRS=[["Magic Cards", "ম্যাজিক তাস"], ["New JILI Magic Cards", "New JILI ম্যাজিক তাস"], ["New Magic Cards", "New ম্যাজিক তাস"], ["Plane Crash", "প্লেন ক্র্যাশ"], ["New JILI Plane Crash", "New JILI প্লেন ক্র্যাশ"], ["New Aviator", "New প্লেন ক্র্যাশ"], ["Wild West", "বন্য পশ্চিম"], ["New JILI Wild West", "New JILI বন্য পশ্চিম"], ["New Wild West", "New বন্য পশ্চিম"], ["Super Cards", "সুপার তাস"], ["New JILI Super Ace", "New JILI Super Ace"], ["New Super Cards", "New সুপার তাস"], ["Super Elements", "সুপার এলিমেন্টস"], ["New JILI Super Elements", "New JILI সুপার এলিমেন্টস"], ["New Super Elements", "New সুপার এলিমেন্টস"], ["FlyX", "ফ্লাইএক্স"], ["New JILI FlyX", "New JILI ফ্লাইএক্স"], ["New Jet", "New ফ্লাইএক্স"], ["Magic Cards Wild Lock", "ম্যাজিক তাস WILD LOCK"], ["New JILI Magic Cards Wild Lock", "New JILI ম্যাজিক তাস WILD LOCK"], ["New Magic Cards Wild Lock", "New ম্যাজিক তাস WILD LOCK"], ["Circus Joker 4096", "সার্কাস জোকার ৪০৯৬"], ["New JILI Circus Joker 4096", "New JILI সার্কাস জোকার ৪০৯৬"], ["New Circus Joker 4096", "New সার্কাস জোকার ৪০৯৬"], ["Gem Fortune 3", "রত্ন ভাগ্য ৩"], ["New JILI Gem Fortune 3", "New JILI রত্ন ভাগ্য ৩"], ["New Gem Fortune 3", "New রত্ন ভাগ্য ৩"], ["Super Cards II", "সুপার তাস II"], ["New JILI Super Ace II", "New JILI Super Ace II"], ["New Super Cards II", "New সুপার তাস II"], ["Boxing King", "বক্সিং কিং"], ["New JILI Boxing King", "New JILI বক্সিং কিং"], ["New Boxing King", "New বক্সিং কিং"], ["Super Cards Deluxe", "সুপার তাস ডিলাক্স"], ["New JILI Super Ace Deluxe", "New JILI Super Ace ডিলাক্স"], ["New Super Cards Deluxe", "New সুপার তাস ডিলাক্স"], ["Anubis", "আনুবিস"], ["New JILI Anubis", "New JILI আনুবিস"], ["New Anubis", "New আনুবিস"], ["Aztec Treasure", "আজটেক ধন"], ["New JILI Aztec Treasure", "New JILI আজটেক ধন"], ["New Aztec Treasure", "New আজটেক ধন"], ["Super Elements 2", "সুপার এলিমেন্টস 2"], ["New JILI Super Elements 2", "New JILI সুপার এলিমেন্টস 2"], ["New Super Elements 2", "New সুপার এলিমেন্টস 2"], ["Pirate Legend", "জলদস্যু কিংবদন্তি"], ["New JILI Pirate Legend", "New JILI জলদস্যু কিংবদন্তি"], ["New Pirate Legend", "New জলদস্যু কিংবদন্তি"], ["Dragon Gem 500", "ড্রাগন রত্ন ৫০০"], ["New JILI Dragon Gem 500", "New JILI ড্রাগন রত্ন ৫০০"], ["New Dragon Gem 500", "New ড্রাগন রত্ন ৫০০"], ["Pinata Wins", "পিনাটা জয়"], ["New JILI Pinata Wins", "New JILI পিনাটা জয়"], ["New Pinata Wins", "New পিনাটা জয়"], ["Sugar Teddy x1000", "সুগার টেডি x1000"], ["New JILI Sugar Teddy x1000", "New JILI সুগার টেডি x1000"], ["New Sugar Teddy x1000", "New সুগার টেডি x1000"], ["Golden Empire", "গোল্ডেন এম্পায়ার"], ["New JILI Golden Empire", "New JILI গোল্ডেন এম্পায়ার"], ["New Golden Empire", "New গোল্ডেন এম্পায়ার"], ["Garuda Warrior 500", "গরুড় যোদ্ধা 500"], ["New JILI Garuda Warrior 500", "New JILI গরুড় যোদ্ধা 500"], ["New Garuda Warrior 500", "New গরুড় যোদ্ধা 500"], ["Chinese New Year Plus", "চাইনিজ নিউ ইয়ার আরও অনেক"], ["New JILI Chinese New Year Plus", "New JILI চাইনিজ নিউ ইয়ার আরও অনেক"], ["New Chinese New Year Plus", "New চাইনিজ নিউ ইয়ার আরও অনেক"], ["Inca Queen 2", "ইনকা রাণী ২"], ["New JILI Inca Queen 2", "New JILI ইনকা রাণী ২"], ["New Inca Queen 2", "New ইনকা রাণী ২"], ["Gem Fortune", "রত্ন ভাগ্য"], ["New JILI Gem Fortune", "New JILI রত্ন ভাগ্য"], ["New Gem Fortune", "New রত্ন ভাগ্য"], ["Money Rain", "টাকার বৃষ্টি"], ["New JILI Money Rain", "New JILI টাকার বৃষ্টি"], ["New Money Rain", "New টাকার বৃষ্টি"], ["Super Cards Winner", "সুপার তাস উইনার"], ["New JILI Super Ace Winner", "New JILI Super Ace উইনার"], ["New Super Cards Winner", "New সুপার তাস উইনার"], ["Golden Bank", "গোল্ডেন ব্যাঙ্ক"], ["New JILI Golden Bank", "New JILI গোল্ডেন ব্যাঙ্ক"], ["New Golden Bank", "New গোল্ডেন ব্যাঙ্ক"], ["Lucky Jackpot", "ভাগ্যবান জ্যাকপট"], ["New JILI Lucky Jackpot", "New JILI ভাগ্যবান জ্যাকপট"], ["New Lucky Jackpot", "New ভাগ্যবান জ্যাকপট"], ["Cash Mania", "ক্যাশ ম্যানিয়া"], ["New JILI Cash Mania", "New JILI ক্যাশ ম্যানিয়া"], ["New Cash Mania", "New ক্যাশ ম্যানিয়া"], ["Wild Fire", "বন্য আগুন"], ["New JILI Wild Fire", "New JILI বন্য আগুন"], ["New Wild Fire", "New বন্য আগুন"], ["Dragon Fortune", "ড্রাগন ভাগ্য"], ["New JILI Dragon Fortune", "New JILI ড্রাগন ভাগ্য"], ["New Dragon Fortune", "New ড্রাগন ভাগ্য"], ["Gold Rush", "সোনার রাশ"], ["New JILI Gold Rush", "New JILI সোনার রাশ"], ["New Gold Rush", "New সোনার রাশ"], ["Jungle King", "জঙ্গলের রাজা"], ["New JILI Jungle King", "New JILI জঙ্গলের রাজা"], ["New Jungle King", "New জঙ্গলের রাজা"], ["Ocean Treasure", "সমুদ্রের ধন"], ["New JILI Ocean Treasure", "New JILI সমুদ্রের ধন"], ["New Ocean Treasure", "New সমুদ্রের ধন"], ["Golden Tiger", "সোনার বাঘ"], ["New JILI Golden Tiger", "New JILI সোনার বাঘ"], ["New Golden Tiger", "New সোনার বাঘ"], ["Temple of Zeus", "জিউসের মন্দির"], ["New JILI Temple of Zeus", "New JILI জিউসের মন্দির"], ["New Temple of Zeus", "New জিউসের মন্দির"], ["Candy Kingdom", "ক্যান্ডি রাজ্য"], ["New JILI Candy Kingdom", "New JILI ক্যান্ডি রাজ্য"], ["New Candy Kingdom", "New ক্যান্ডি রাজ্য"], ["Big Fish Kingdom", "বড় মাছের রাজ্য"], ["New JILI Big Fish Kingdom", "New JILI বড় মাছের রাজ্য"], ["New Big Fish Kingdom", "New বড় মাছের রাজ্য"], ["Star Princess", "তারার রাজকন্যা"], ["New JILI Star Princess", "New JILI তারার রাজকন্যা"], ["New Star Princess", "New তারার রাজকন্যা"], ["Gods vs Demons", "দেবতা বনাম অসুর"], ["New JILI Gods vs Demons", "New JILI দেবতা বনাম অসুর"], ["New Gods vs Demons", "New দেবতা বনাম অসুর"], ["Sun of Egypt", "সান অব মিশর"], ["New JILI Sun of Egypt", "New JILI সান অব মিশর"], ["New Sun of Egypt", "New সান অব মিশর"], ["Ancient Book", "প্রাচীন বই"], ["New JILI Ancient Book", "New JILI প্রাচীন বই"], ["New Ancient Book", "New প্রাচীন বই"], ["Ancient Treasure", "প্রাচীন ধন"], ["New JILI Ancient Treasure", "New JILI প্রাচীন ধন"], ["New Ancient Treasure", "New প্রাচীন ধন"], ["Temple Rise", "মন্দিরের উত্থান"], ["New JILI Temple Rise", "New JILI মন্দিরের উত্থান"], ["New Temple Rise", "New মন্দিরের উত্থান"], ["Play Slots", "প্লে স্লটস"], ["New JILI Play Slots", "New JILI প্লে স্লটস"], ["New Play Slots", "New প্লে স্লটস"], ["Pro Slots", "প্রো স্লটস"], ["New JILI Pro Slots", "New JILI প্রো স্লটস"], ["New Pro Slots", "New প্রো স্লটস"], ["Joy Slots", "জয় স্লটস"], ["New JILI Joy Slots", "New JILI জয় স্লটস"], ["New Joy Slots", "New জয় স্লটস"], ["Fortune Lion", "সৌভাগ্য বয়ে আনা সিংহ"], ["New JILI Fortune Lion", "New JILI সৌভাগ্য বয়ে আনা সিংহ"], ["New Fortune Lion", "New সৌভাগ্য বয়ে আনা সিংহ"], ["Live Table", "লাইভ টেবিল"], ["New JILI Live Table", "New JILI লাইভ টেবিল"], ["New Live Table", "New লাইভ টেবিল"], ["Live Table Pro", "লাইভ টেবিল প্রো"], ["New JILI Live Table Pro", "New JILI লাইভ টেবিল প্রো"], ["New Live Table Pro", "New লাইভ টেবিল প্রো"], ["Big Wheel", "বড় চাকা"], ["New JILI Big Wheel", "New JILI বড় চাকা"], ["New Big Wheel", "New বড় চাকা"], ["Crazy Wheel", "পাগলা চাকা"], ["New JILI Crazy Wheel", "New JILI পাগলা চাকা"], ["New Crazy Wheel", "New পাগলা চাকা"], ["Lightning Roulette", "বজ্র রুলেট"], ["New JILI Lightning Roulette", "New JILI বজ্র রুলেট"], ["New Lightning Roulette", "New বজ্র রুলেট"], ["Wealth Live", "সম্পত্তি লাইভ"], ["New JILI Wealth Live", "New JILI সম্পত্তি লাইভ"], ["New Wealth Live", "New সম্পত্তি লাইভ"], ["Dream Wheel", "স্বপ্ন চাকা"], ["New JILI Dream Wheel", "New JILI স্বপ্ন চাকা"], ["New Dream Wheel", "New স্বপ্ন চাকা"], ["Dance Wheel", "নাচের চাকা"], ["New JILI Dance Wheel", "New JILI নাচের চাকা"], ["New Dance Wheel", "New নাচের চাকা"], ["Treasure Hunt Adventure", "ধন শিকার অভিযান"], ["New JILI Treasure Hunt Adventure", "New JILI ধন শিকার অভিযান"], ["New Treasure Hunt Adventure", "New ধন শিকার অভিযান"], ["Cash or Crash", "ক্যাশ অর ক্র্যাশ"], ["New JILI Cash or Crash", "New JILI ক্যাশ অর ক্র্যাশ"], ["New Cash or Crash", "New ক্যাশ অর ক্র্যাশ"], ["Sic Bo", "সিক বো"], ["New JILI Sic Bo", "New JILI সিক বো"], ["New Sic Bo", "New সিক বো"], ["Dragon Tiger", "ড্রাগন টাইগার"], ["New JILI Dragon Tiger", "New JILI ড্রাগন টাইগার"], ["New Dragon Tiger", "New ড্রাগন টাইগার"], ["Baccarat", "ব্যাকারাট"], ["New JILI Baccarat", "New JILI ব্যাকারাট"], ["New Baccarat", "New ব্যাকারাট"], ["Speed Baccarat", "স্পিড ব্যাকারাট"], ["New JILI Speed Baccarat", "New JILI স্পিড ব্যাকারাট"], ["New Speed Baccarat", "New স্পিড ব্যাকারাট"], ["Blackjack", "ব্ল্যাকজ্যাক"], ["New JILI Blackjack", "New JILI ব্ল্যাকজ্যাক"], ["New Blackjack", "New ব্ল্যাকজ্যাক"], ["Roulette", "রুলেট"], ["New JILI Roulette", "New JILI রুলেট"], ["New Roulette", "New রুলেট"], ["Teen Patti", "তিন পাত্তি"], ["New JILI Teen Patti", "New JILI তিন পাত্তি"], ["New Teen Patti", "New তিন পাত্তি"], ["Poker", "পোকার"], ["New JILI Poker", "New JILI পোকার"], ["New Poker", "New পোকার"], ["Casino Hold'em", "ক্যাসিনো হোল্ড'এম"], ["New JILI Casino Hold'em", "New JILI ক্যাসিনো হোল্ড'এম"], ["New Casino Hold'em", "New ক্যাসিনো হোল্ড'এম"], ["Texas Hold'em Bonus", "টেক্সাস হোল্ড'এম বোনাস"], ["New JILI Texas Hold'em Bonus", "New JILI টেক্সাস হোল্ড'এম বোনাস"], ["New Texas Hold'em Bonus", "New টেক্সাস হোল্ড'এম বোনাস"], ["Caribbean Stud", "ক্যারিবিয়ান স্টাড"], ["New JILI Caribbean Stud", "New JILI ক্যারিবিয়ান স্টাড"], ["New Caribbean Stud", "New ক্যারিবিয়ান স্টাড"], ["Three Card Poker", "থ্রি কার্ড পোকার"], ["New JILI Three Card Poker", "New JILI থ্রি কার্ড পোকার"], ["New Three Card Poker", "New থ্রি কার্ড পোকার"], ["Ultimate Texas Hold'em", "উল্টিমেট টেক্সাস হোল্ড'এম"], ["New JILI Ultimate Texas Hold'em", "New JILI উল্টিমেট টেক্সাস হোল্ড'এম"], ["New Ultimate Texas Hold'em", "New উল্টিমেট টেক্সাস হোল্ড'এম"], ["Ultimate Texas Hold'em Pro", "আলটিমেট টেক্সাস হোল্ড'এম"], ["New JILI Ultimate Texas Hold'em Pro", "New JILI আলটিমেট টেক্সাস হোল্ড'এম"], ["New Ultimate Texas Hold'em Pro", "New আলটিমেট টেক্সাস হোল্ড'এম"], ["Jackpot Fishing", "জ্যাকপট ফিশিং"], ["New JILI Jackpot Fishing", "New JILI জ্যাকপট ফিশিং"], ["New Jackpot Fishing", "New জ্যাকপট ফিশিং"], ["Dragon Fishing", "ড্রাগন ফিশিং"], ["New JILI Dragon Fishing", "New JILI ড্রাগন ফিশিং"], ["New Dragon Fishing", "New ড্রাগন ফিশিং"], ["Ocean King", "ওশান কিং"], ["New JILI Ocean King", "New JILI ওশান কিং"], ["New Ocean King", "New ওশান কিং"], ["Fishing God", "ফিশিং গড"], ["New JILI Fishing God", "New JILI ফিশিং গড"], ["New Fishing God", "New ফিশিং গড"], ["Mega Fishing", "মেগা ফিশিং"], ["New JILI Mega Fishing", "New JILI মেগা ফিশিং"], ["New Mega Fishing", "New মেগা ফিশিং"], ["Royal Fishing", "রয়্যাল ফিশিং"], ["New JILI Royal Fishing", "New JILI রয়্যাল ফিশিং"], ["New Royal Fishing", "New রয়্যাল ফিশিং"], ["Golden Fish", "গোল্ডেন ফিশ"], ["New JILI Golden Fish", "New JILI গোল্ডেন ফিশ"], ["New Golden Fish", "New গোল্ডেন ফিশ"], ["Lucky Fishing", "লাকি ফিশিং"], ["New JILI Lucky Fishing", "New JILI লাকি ফিশিং"], ["New Lucky Fishing", "New লাকি ফিশিং"], ["Bomb Fishing", "বোম্ব ফিশিং"], ["New JILI Bomb Fishing", "New JILI বোম্ব ফিশিং"], ["New Bomb Fishing", "New বোম্ব ফিশিং"], ["Star Fishing", "স্টার ফিশিং"], ["New JILI Star Fishing", "New JILI স্টার ফিশিং"], ["New Star Fishing", "New স্টার ফিশিং"], ["Fishing Master", "ফিশিং মাস্টার"], ["New JILI Fishing Master", "New JILI ফিশিং মাস্টার"], ["New Fishing Master", "New ফিশিং মাস্টার"], ["Deep Sea Fishing", "ডিপ সি ফিশিং"], ["New JILI Deep Sea Fishing", "New JILI ডিপ সি ফিশিং"], ["New Deep Sea Fishing", "New ডিপ সি ফিশিং"], ["Fishing War", "ফিশিং ওয়ার"], ["New JILI Fishing War", "New JILI ফিশিং ওয়ার"], ["New Fishing War", "New ফিশিং ওয়ার"], ["Shark Hunter", "শার্ক হান্টার"], ["New JILI Shark Hunter", "New JILI শার্ক হান্টার"], ["New Shark Hunter", "New শার্ক হান্টার"], ["Octopus King", "অক্টোপাস কিং"], ["New JILI Octopus King", "New JILI অক্টোপাস কিং"], ["New Octopus King", "New অক্টোপাস কিং"], ["Mermaid Fishing", "মারমেইড ফিশিং"], ["New JILI Mermaid Fishing", "New JILI মারমেইড ফিশিং"], ["New Mermaid Fishing", "New মারমেইড ফিশিং"], ["Treasure Fishing", "ট্রেজার ফিশিং"], ["New JILI Treasure Fishing", "New JILI ট্রেজার ফিশিং"], ["New Treasure Fishing", "New ট্রেজার ফিশিং"], ["Fishing Party", "ফিশিং পার্টি"], ["New JILI Fishing Party", "New JILI ফিশিং পার্টি"], ["New Fishing Party", "New ফিশিং পার্টি"], ["Captain Fishing", "ক্যাপ্টেন ফিশিং"], ["New JILI Captain Fishing", "New JILI ক্যাপ্টেন ফিশিং"], ["New Captain Fishing", "New ক্যাপ্টেন ফিশিং"], ["Fishing Legend", "ফিশিং লেজেন্ড"], ["New JILI Fishing Legend", "New JILI ফিশিং লেজেন্ড"], ["New Fishing Legend", "New ফিশিং লেজেন্ড"], ["Wild Fishing", "ওয়াইল্ড ফিশিং"], ["New JILI Wild Fishing", "New JILI ওয়াইল্ড ফিশিং"], ["New Wild Fishing", "New ওয়াইল্ড ফিশিং"], ["Fishing Hunter", "ফিশিং হান্টার"], ["New JILI Fishing Hunter", "New JILI ফিশিং হান্টার"], ["New Fishing Hunter", "New ফিশিং হান্টার"], ["Gold Fish", "গোল্ড ফিশ"], ["New JILI Gold Fish", "New JILI গোল্ড ফিশ"], ["New Gold Fish", "New গোল্ড ফিশ"], ["Fishing World", "ফিশিং ওয়ার্ল্ড"], ["New JILI Fishing World", "New JILI ফিশিং ওয়ার্ল্ড"], ["New Fishing World", "New ফিশিং ওয়ার্ল্ড"], ["Rummy", "রামি"], ["New JILI Rummy", "New JILI রামি"], ["New Rummy", "New রামি"], ["Callbreak", "কলব্রেক"], ["New JILI Callbreak", "New JILI কলব্রেক"], ["New Callbreak", "New কলব্রেক"], ["Callbreak Quick", "কলব্রেক কুইক"], ["New JILI Callbreak Quick", "New JILI কলব্রেক কুইক"], ["New Callbreak Quick", "New কলব্রেক কুইক"], ["Ludo Quick", "লুডো কুইক"], ["New JILI Ludo Quick", "New JILI লুডো কুইক"], ["New Ludo Quick", "New লুডো কুইক"], ["Teen Patti 20-20", "টিনপট্টি ২০-২০"], ["New JILI Teen Patti 20-20", "New JILI টিনপট্টি ২০-২০"], ["New Teen Patti 20-20", "New টিনপট্টি ২০-২০"], ["Domino Go", "ডমিনো গো"], ["New JILI Domino Go", "New JILI ডমিনো গো"], ["New Domino Go", "New ডমিনো গো"], ["AK47", "একে৪৭"], ["New JILI AK47", "New JILI একে৪৭"], ["New AK47", "New একে৪৭"], ["Speed Flower", "স্পিড ফ্লাওয়ার"], ["New JILI Speed Flower", "New JILI স্পিড ফ্লাওয়ার"], ["New Speed Flower", "New স্পিড ফ্লাওয়ার"], ["Texas Hold'em", "টেক্সাস হোল্ডেম"], ["New JILI Texas Hold'em", "New JILI টেক্সাস হোল্ডেম"], ["New Texas Hold'em", "New টেক্সাস হোল্ডেম"], ["Pool Rummy", "পুল রামি"], ["New JILI Pool Rummy", "New JILI পুল রামি"], ["New Pool Rummy", "New পুল রামি"], ["Texas Hold'em (Ante)", "টেক্সাস হোল্ডেম (অ্যান্টি)"], ["New JILI Texas Hold'em (Ante)", "New JILI টেক্সাস হোল্ডেম (অ্যান্টি)"], ["New Texas Hold'em (Ante)", "New টেক্সাস হোল্ডেম (অ্যান্টি)"], ["Red Black", "লাল কালো"], ["New JILI Red Black", "New JILI লাল কালো"], ["New Red Black", "New লাল কালো"], ["Dragon", "ড্রাগন"], ["New JILI Dragon", "New JILI ড্রাগন"], ["New Dragon", "New ড্রাগন"], ["Mini Flush", "মিনি ফ্লাশ"], ["New JILI Mini Flush", "New JILI মিনি ফ্লাশ"], ["New Mini Flush", "New মিনি ফ্লাশ"], ["Golden Flower", "সোনালী ফুল"], ["New JILI Golden Flower", "New JILI সোনালী ফুল"], ["New Golden Flower", "New সোনালী ফুল"], ["Casino Poker", "ক্যাসিনো পোকার"], ["New JILI Casino Poker", "New JILI ক্যাসিনো পোকার"], ["New Casino Poker", "New ক্যাসিনো পোকার"], ["Blackjack 3D", "ব্ল্যাক জ্যাক (৩ডি)"], ["New JILI Blackjack 3D", "New JILI ব্ল্যাক জ্যাক (৩ডি)"], ["New Blackjack 3D", "New ব্ল্যাক জ্যাক (৩ডি)"], ["7 Up 7 Down", "৭আপ৭ডাউন"], ["New JILI 7 Up 7 Down", "New JILI ৭আপ৭ডাউন"], ["New 7 Up 7 Down", "New ৭আপ৭ডাউন"], ["Cricket Dice", "ক্রিকেট ডাইস"], ["New JILI Cricket Dice", "New JILI ক্রিকেট ডাইস"], ["New Cricket Dice", "New ক্রিকেট ডাইস"], ["Lucky Dice", "লাকি ডাইস"], ["New JILI Lucky Dice", "New JILI লাকি ডাইস"], ["New Lucky Dice", "New লাকি ডাইস"], ["Ball Dice", "বল ডাইস"], ["New JILI Ball Dice", "New JILI বল ডাইস"], ["New Ball Dice", "New বল ডাইস"], ["Field Dice", "মাঠের ডাইস"], ["New JILI Field Dice", "New JILI মাঠের ডাইস"], ["New Field Dice", "New মাঠের ডাইস"], ["Poly Dice", "পলি ডাইস"], ["New JILI Poly Dice", "New JILI পলি ডাইস"], ["New Poly Dice", "New পলি ডাইস"], ["Rocket Race", "রকেট রেস"], ["New JILI Rocket Race", "New JILI রকেট রেস"], ["New Rocket Race", "New রকেট রেস"], ["Turbo Scratch", "টার্বো স্ক্র্যাচ"], ["New JILI Turbo Scratch", "New JILI টার্বো স্ক্র্যাচ"], ["New Turbo Scratch", "New টার্বো স্ক্র্যাচ"], ["Keno Dice", "কেনো ডাইস"], ["New JILI Keno Dice", "New JILI কেনো ডাইস"], ["New Keno Dice", "New কেনো ডাইস"], ["Stock Plinko", "স্টক প্লিংকো"], ["New JILI Stock Plinko", "New JILI স্টক প্লিংকো"], ["New Stock Plinko", "New স্টক প্লিংকো"], ["Four Number Dice", "চার সংখ্যা ডাইস"], ["New JILI Four Number Dice", "New JILI চার সংখ্যা ডাইস"], ["New Four Number Dice", "New চার সংখ্যা ডাইস"], ["Rocket League", "রকেট লিগ"], ["New JILI Rocket League", "New JILI রকেট লিগ"], ["New Rocket League", "New রকেট লিগ"], ["Rocket Cup", "রকেট কাপ"], ["New JILI Rocket Cup", "New JILI রকেট কাপ"], ["New Rocket Cup", "New রকেট কাপ"], ["Andar Bahar", "আন্দর বাহার"], ["New JILI Andar Bahar", "New JILI আন্দর বাহার"], ["New Andar Bahar", "New আন্দর বাহার"], ["Teen Patti Classic", "টিন পট্টি"], ["New JILI Teen Patti Classic", "New JILI টিন পট্টি"], ["New Teen Patti Classic", "New টিন পট্টি"], ["Mines", "মাইনস • Mines"], ["New JILI Mines", "New JILI মাইনস • Mines"], ["New Mines", "New মাইনস • Mines"], ["Dice", "ডাইস • Dice"], ["New JILI Dice", "New JILI ডাইস • Dice"], ["New Dice", "New ডাইস • Dice"], ["Hi-Lo", "হাই-লো • Hi-Lo"], ["New JILI Hi-Lo", "New JILI হাই-লো • Hi-Lo"], ["New Hi-Lo", "New হাই-লো • Hi-Lo"], ["Plinko", "প্লিংকো • Plinko"], ["New JILI Plinko", "New JILI প্লিংকো • Plinko"], ["New Plinko", "New প্লিংকো • Plinko"], ["Scratch Card", "স্ক্র্যাচ কার্ড • Scratch"], ["New JILI Scratch Card", "New JILI স্ক্র্যাচ কার্ড • Scratch"], ["New Scratch Card", "New স্ক্র্যাচ কার্ড • Scratch"], ["Cards", "তাস"],["Favorites", "পছন্দের"], ["Recent", "সাম্প্রতিক"]].concat([
/* nav, categories, common buttons */
["Home","হোম"],["Slots","স্লট"],["Live","লাইভ"],["Fishing","ফিশিং"],["Arcade / Poker","আর্কেড / পোকার"],
["Arcade","আর্কেড"],["Sports","স্পোর্টস"],["Lottery","লটারি"],["Crash","ক্র্যাশ"],["Casino","ক্যাসিনো"],
["Wallet","ওয়ালেট"],["WALLET","ওয়ালেট"],["Logout","লগআউট"],["Login","লগইন"],["Register","নিবন্ধন করুন"],
["Create Account","অ্যাকাউন্ট তৈরি করুন"],["All","সব"],["Hot","গরম"],["E-Sports","ই-স্পোর্টস"],
["Originals","অরিজিনাল"],["Play Now","এখন খেলুন"],["Open Game","গেম খুলুন"],["Play","খেলুন"],
["Lobby","লবি"],["Close","বন্ধ করুন"],["Balance","ব্যালেন্স"],["BALANCE","ব্যালেন্স"],
["YOUR P/L","আপনার লাভ/ক্ষতি"],["Deposit","ডিপোজিট"],["Withdraw","উত্তোলন"],["Withdrawal","উত্তোলন"],
["Bet Amount","বেটের পরিমাণ"],["BET AMOUNT","বেটের পরিমাণ"],["PLACE BET","বেট বসান"],["Place Bet","বেট বসান"],
["Cash Out","ক্যাশ আউট"],["CASH OUT","ক্যাশ আউট"],["Search games","গেম খুঁজুন"],
["Customer Support","গ্রাহক সেবা"],["Back to top","উপরে যান"],["Now playing:","এখন খেলছেন:"],
["Recent:","সাম্প্রতিক:"],["Hot Games","গরম খেলা"],["47 games","৪৭টি গেম"],
["Slots • Live • Fishing • Arcade","স্লট • লাইভ • ফিশিং • আর্কেড"],
["No games matched — try “Super Ace”, “Aviator” or “Fishing”.","কোনো গেম মেলেনি — “Super Ace”, “Aviator” বা “ফিশিং” লিখে খুঁজুন।"],
["More games","আরও খেলা"],["Game Guide","গেম গাইড"],["New Player","নতুন প্লেয়ার"],["Club","ক্লাব"],
["Responsible Play","দায়িত্বশীল খেলা"],["Slot Games","স্লট গেম"],["Best Games","সেরা গেম"],
["Best Support","সেরা সমর্থন"],["Show Friends","বন্ধুদের দেখান"],["Messages","বার্তা"],
["User Agreement","ব্যবহারকারী চুক্তি"],
["Tap any tile and that game opens in its own theme — powered by our own engines (Slots, Crash, Cards, Fishing and more) on the same wallet balance. No API, no provider fee.",
 "প্রতিটি টাইল ট্যাপ করলেই সেই নামের থিমে গেমটা খুলবে — পেছনে চলবে নিজের তৈরি ইঞ্জিন (Slots, Crash, Cards, Fishing ইত্যাদি), একই wallet ব্যালেন্সে। কোনো API নয়, কোনো provider fee নয়।"],
["⭐ Favorites & Recent Games","⭐ পছন্দের ও সাম্প্রতিক গেম"],
["Tap ⭐ on a tile to add it to favorites; games you play appear here as recent.",
 "টাইলের ⭐ চাপলে পছন্দে যোগ হবে, খেলা গেম এখানে সাম্প্রতিক হিসেবে থাকবে।"],
["⭐ Favorites","⭐ পছন্দের"],["🕘 Recent","🕘 সাম্প্রতিক"],
["Play responsibly (18+)","দায়িত্বের সাথে খেলুন (18+)"],
["Log in from the login page","লগইন পেজ থেকে লগইন করুন"],
["Registration is through an agent","নিবন্ধন এজেন্টের মাধ্যমে"],
["All games are on this page","সব গেম এই পৃষ্ঠাতেই আছে"],
["now playable! Open it from the lobby","এখন playable! Lobby থেকে খুলুন"],
["all games are playable with your balance — open one from the lobby","সব গেম ব্যালেন্স দিয়ে খেলা যাচ্ছে, লবি থেকে খুলুন"],
["Customer support — tap a game's ⓘ button for help","গ্রাহক সেবা — সাহায্যের জন্য গেমের ⓘ বাটন চাপুন"],
/* login */
["User Login","ইউজার লগইন"],
["Log in and play — wallet, deposit and withdrawal are right here.","লগইন করে গেম খেলুন — ওয়ালেট, ডিপোজিট ও উত্তোলন এখানেই।"],
["Create a new account — balance starts at 0, deposits go through your agent.","নতুন অ্যাকাউন্ট তৈরি করুন — ব্যালেন্স 0 থেকে শুরু, QR দিয়ে ডিপোজিট।"],
["Your username","আপনার username"],["New username","নতুন username"],
["No account? Tap Create Account above to create a new account.","অ্যাকাউন্ট নেই? উপরে Create Account চাপ দিয়ে নতুন অ্যাকাউন্ট তৈরি করুন।"],
["Your new account balance starts at 0. Send a deposit request and it goes to your agent — once the agent approves, money is added to your balance.",
 "নতুন অ্যাকাউন্টের ব্যালেন্স 0 থেকে শুরু হবে। QR স্ক্যান করে পেমেন্ট করে Amount ও Transaction ID Submit করুন — verify হলেই ব্যালেন্সে টাকা যোগ হবে।"],
["Reset data","ডেটা রিসেট"],["Reset done","রিসেট হয়েছে"],
["Username or password did not match — try again, or create a new account with Create Account.",
 "Username বা password মেলেনি — আবার চেষ্টা করুন, অথবা Create Account দিয়ে নতুন অ্যাকাউন্ট তৈরি করুন।"],
["Only user login is available on this page.","এই পেজে শুধু ইউজার লগইন হবে।"],
["Username must be 3–24 characters — letters, numbers, _ . - only.",
 "Username ৩–২৪ অক্ষরের হবে — শুধু ইংরেজি অক্ষর, সংখ্যা, _ . - ব্যবহার করুন।"],
["Password must be at least 4 characters.","Password কমপক্ষে ৪ অক্ষরের দিন।"],
["The two passwords did not match — please re-enter.","দুইটা password মেলেনি — আবার লিখুন।"],
["This username already exists — log in, or choose another username.","এই username আগেই আছে — লগইন করুন, অথবা অন্য username নিন।"],
["New user account created — balance 0","নতুন ইউজার অ্যাকাউন্ট তৈরি — ব্যালেন্স 0"],
["Account created: ","অ্যাকাউন্ট তৈরি হয়েছে: "],
["balance 0 — send a deposit request to your agent","ব্যালেন্স 0, ডিপোজিট রিকোয়েস্ট এজেন্টের কাছে পাঠান"],
["Login: ","লগইন: "],
/* wallet */
["My Wallet","আমার ওয়ালেট"],
["Send a deposit request to your agent; once the agent approves, money is added to your balance. Withdrawals also need agent approval.",
 "Deposit-এর জন্য এজেন্টের কাছে রিকোয়েস্ট পাঠান, এজেন্ট approve করলেই ব্যালেন্সে টাকা যোগ হবে। Withdraw-ও এজেন্টের approval-এ যাবে।"],
["See your balance here. Deposit and withdraw through your agent — your balance updates once the agent approves.",
 "আপনার Balance এখানে দেখুন। Deposit ও Withdraw এজেন্টের মাধ্যমে — এজেন্ট approve করলেই ব্যালেন্স আপডেট হবে।"],
["Through your agent","এজেন্টের মাধ্যমে"],["With agent approval","এজেন্টের approval-এ"],
["My Agent","আমার এজেন্ট"],["Total bet / returned","মোট বেট / ফেরত"],["Pending requests","PENDING রিকোয়েস্ট"],
["Deposit Request","ডিপোজিট রিকোয়েস্ট"],
["Choose an agent, amount and payment method, then send the request — Bangla QR is selected by default. Once the agent approves, money moves from the agent's balance to yours.",
 "এজেন্ট, amount আর payment method বেছে রিকোয়েস্ট পাঠান — Bangla QR ডিফল্ট সিলেক্ট করা আছে। এজেন্ট approve করলে তার ব্যালেন্স থেকে আপনার ব্যালেন্সে টাকা যাবে।"],
["PAYMENT METHOD","PAYMENT METHOD — পেমেন্ট মেথড"],
["Selected by default","ডিফল্ট সিলেক্টেড"],["Option","অপশন"],
["Send a deposit request with Bangla QR — once the agent approves, money is added to your balance.",
 "Bangla QR দিয়ে Deposit রিকোয়েস্ট পাঠান — এজেন্ট approve করলে ব্যালেন্সে টাকা যোগ হবে।"],
["Send Deposit Request","ডিপোজিট রিকোয়েস্ট পাঠান"],
["Deposit — Bangla QR","ডিপোজিট — Bangla QR"],
["Scan the Bangla QR below and pay — you can scan from bKash, Nagad, Rocket or any bank app. Only Bangla QR payment is accepted.",
 "নিচের Bangla QR স্ক্যান করে পেমেন্ট করুন — bKash, Nagad, Rocket বা যেকোনো ব্যাংক অ্যাপ থেকে স্ক্যান করা যাবে। শুধু Bangla QR পেমেন্টই চলবে।"],
["After paying, give the Transaction ID in the box below — just the ID, nothing else.",
 "পেমেন্ট হয়ে গেলে Transaction ID টা শুধু নিচের বক্সে দিন।"],
["We will verify and let you know — once verified, the money is added to your balance.",
 "ভেরিফাই করে আমরা জানাবো — verify হলে আপনার ব্যালেন্সে টাকা যোগ হবে।"],
["Scan the QR and pay, then give the Transaction ID in the box below.",
 "QR স্ক্যান করে পেমেন্ট করুন, তারপর Transaction ID টা নিচের বক্সে দিন।"],
["AMOUNT — how much you sent","AMOUNT — কত টাকা পাঠিয়েছেন"],
["TRANSACTION ID","TRANSACTION ID — ট্রানজেকশন আইডি"],
["Enter Transaction ID","Transaction ID লিখুন"],
["Submit for Verification","ভেরিফাইয়ের জন্য পাঠান"],
["Transaction ID sent — we will verify and let you know","Transaction ID পাঠানো হয়েছে — ভেরিফাই করে আমরা জানাবো"],
["verification in progress, we will let you know","ভেরিফাই চলছে, আমরা জানাবো"],
["Enter a valid amount — how much you sent","সঠিক amount দিন — কত টাকা পাঠিয়েছেন"],
["Please enter the Transaction ID correctly in the box","Transaction ID টা বক্সে ঠিকমতো দিন"],
["This Transaction ID was already submitted — we will verify and let you know",
 "এই Transaction ID আগেই পাঠানো হয়েছে — ভেরিফাই করে আমরা জানাবো"],
["Submitted!","পাঠানো হয়েছে!"],
["We will verify and let you know — once verification is complete, the money is added to your balance. Until then the request stays",
 "ভেরিফাই করে আমরা জানাবো — verify সম্পন্ন হলে আপনার ব্যালেন্সে টাকা যোগ হবে। ততক্ষণ রিকোয়েস্ট"],
["Bangla QR code — scan to pay","Bangla QR code — scan to pay"],
["will remain.","থাকবে।"],
["Withdrawal Request","উত্তোলন রিকোয়েস্ট"],
["Withdraw","উত্তোলন"],
["Choose bKash / Nagad / Rocket, enter your own number and amount, then confirm with your account password. The amount is held as soon as you send the request — once the admin approves, money is sent to your number; if rejected, it returns to your balance.",
 "bKash / Nagad / Rocket বেছে নিজের নম্বর ও amount দিন, তারপর account password দিয়ে confirm করুন। রিকোয়েস্ট পাঠালেই amount hold হয়ে যাবে — admin approve করলে আপনার নম্বরে টাকা পাঠানো হবে, reject হলে ব্যালেন্সে ফেরত আসবে।"],
["PAYMENT METHOD — choose how you receive it","PAYMENT METHOD — কোন মাধ্যমে নেবেন"],
["YOUR NUMBER — your own number","YOUR NUMBER — আপনার নিজের নম্বর"],
["AMOUNT (৳)","AMOUNT — অ্যামাউন্ট (৳)"],
["ACCOUNT PASSWORD — enter it to confirm","ACCOUNT PASSWORD — confirm করতে password দিন"],
["Confirm Withdraw","উত্তোলন নিশ্চিত করুন"],
["Withdrawal Record — my withdrawal history","Withdrawal Record — আমার উত্তোলনের রেকর্ড"],
["All your withdrawal requests stay here with their status — the same record also goes to the admin withdrawal records, where it is approved or rejected.",
 "আপনার সব উত্তোলন রিকোয়েস্ট এখানে status সহ থাকবে — একই রেকর্ড admin-এর withdrawal records-এও যাবে, সেখান থেকে approve / reject হবে।"],
["Total withdrawn (APPROVED)","মোট উত্তোলন (APPROVED)"],
["PENDING (HOLD)","PENDING (HOLD)"],
["Total requests","মোট রিকোয়েস্ট"],
["All withdrawal history","সব উত্তোলনের হিস্ট্রি"],
["Withdraw / Record","Withdraw / Record"],
["Withdrawable balance: ","উত্তোলনযোগ্য ব্যালেন্স: "],
["No withdrawal record yet — choose bKash / Nagad / Rocket above, enter your own number, amount and account password to withdraw; the record will show here with its status.",
 "এখনো কোনো উত্তোলন রেকর্ড নেই — উপরে bKash / Nagad / Rocket বেছে নিজের নম্বর, amount ও account password দিয়ে withdraw করুন, রেকর্ড এখানে status সহ দেখাবে।"],
["No withdrawal record with this status.","এই status-এ কোনো উত্তোলন রেকর্ড নেই।"],
["amount on hold, waiting for admin approval","amount hold করা আছে, admin approval-এর অপেক্ষায়"],
["money sent to your number","টাকা আপনার নম্বরে পাঠানো হয়েছে"],
["amount returned to your balance","amount ব্যালেন্সে ফেরত এসেছে"],
["number: ","নম্বর: "],
["did not match — try again. No money was held.","মেলেনি — আবার চেষ্টা করুন। কোনো টাকা hold হয়নি।"],
["enter your own correct","আপনার নিজের সঠিক"],
["number — 11 digits, starting with 01.","নম্বর দিন — 11 ডিজিট, 01 দিয়ে শুরু।"],
["Enter a valid amount — how much you want to withdraw.","সঠিক amount দিন — কত টাকা উত্তোলন করবেন।"],
["Insufficient balance — withdrawable: ","ব্যালেন্স যথেষ্ট নয় — উত্তোলনযোগ্য আছে "],
["Enter your account password to confirm.","Confirm করতে আপনার account password দিন।"],
["Withdraw request sent!","Withdraw রিকোয়েস্ট পাঠানো হয়েছে!"],
["The amount is held, status","Amount hold করা হয়েছে, status"],
["— once the admin approves, money is sent to this number. See the record in","— admin approve করলে এই নম্বরে টাকা পাঠানো হবে। রেকর্ড নিচের"],
["below.","-এ দেখুন।"],
["Withdraw cancelled — ","Withdraw cancel হয়েছে — "],
["returned to your balance","ব্যালেন্সে ফেরত এসেছে"],
["The amount is held as soon as you send the request. If the agent approves, the money goes to the agent; if rejected, it returns to your balance.",
 "রিকোয়েস্ট পাঠালেই amount hold হয়ে যাবে। এজেন্ট approve করলে টাকা এজেন্টের কাছে যাবে, reject করলে আপনার ব্যালেন্সে ফেরত আসবে।"],
["Send to","যার কাছে যাবে"],["Send Withdrawal Request","উত্তোলন রিকোয়েস্ট পাঠান"],
["My Requests","আমার রিকোয়েস্ট"],
["My History (Deposit / Withdrawal / Transfer)","আমার হিস্ট্রি (ডিপোজিট / উত্তোলন / ট্রান্সফার)"],
["Go to Game Lobby","গেম লবিতে যান"],["Game Wallet Ledger","গেম Wallet Ledger"],
["Send a request to your agent for a deposit. Once the agent approves, money is added to your balance.",
 "Deposit-এর জন্য এজেন্টের কাছে রিকোয়েস্ট পাঠান। এজেন্ট approve করলেই ব্যালেন্সে টাকা যোগ হবে।"],
["request: ","রিকোয়েস্ট: "],["amount is on hold","amount hold করা আছে"],
["No requests yet — send a deposit request above; once the agent approves it will show APPROVED here.",
 "এখনো কোনো রিকোয়েস্ট নেই — উপরে Amount, QR ও Transaction ID দিয়ে Submit করুন, verify হলে এখানে APPROVED দেখাবে।"],
["No transfers yet.","এখনো কোনো ট্রান্সফার নেই।"],
["Insufficient balance — you have ","ব্যালেন্স যথেষ্ট নয় — আছে "],
["Withdrawal request — held until approval","উত্তোলন রিকোয়েস্ট — approval পর্যন্ত hold"],
["Deposit request (pending approval)","ডিপোজিট রিকোয়েস্ট (pending approval)"],
["Deposit request sent","ডিপোজিট রিকোয়েস্ট পাঠানো হয়েছে"],
["waiting for approval","approval-এর অপেক্ষায়"],
["Withdrawal request sent — amount held","উত্তোলন রিকোয়েস্ট পাঠানো হয়েছে — amount hold করা হয়েছে"],
["selected — this method will show on the request, agent approval and ledger.",
 "সিলেক্ট করা হয়েছে — রিকোয়েস্ট, এজেন্ট approval আর লেজারে এই মেথড দেখাবে।"],
["Insufficient balance — send a deposit request to your agent from the wallet",
 "ব্যালেন্স যথেষ্ট নয় — ওয়ালেট থেকে এজেন্টের কাছে ডিপোজিট রিকোয়েস্ট পাঠান"],
["Enter a valid amount","সঠিক amount দিন"],
["Admin to agent starting balance","Admin থেকে agent-এর প্রাথমিক ব্যালেন্স"],
["Agent to user starting balance","Agent থেকে user-এর প্রাথমিক ব্যালেন্স"],
["commission on net loss","-এর নিট লসের "],["% commission","% কমিশন"],
/* in-game dynamic text */
["You won!","আপনি জিতলেন!"],["won! Returned ","জিতেছে! ফেরত "],["won! ","জিতেছে! "],
["won — you lost ","জিতেছে — আপনি হারলেন "],["won — lost ","জিতেছে — হারলেন "],
["Dealer won (","Dealer জিতলো ("],["lost ","হারলেন "],["returned ","ফেরত "],
["your bet returned ","আপনার bet ফেরত "],["bet returned","bet ফেরত"],
["almost the full bet returned: ","bet প্রায় পুরো ফেরত: "],
["launch again","আবার launch করুন"],["try again","আবার চেষ্টা করুন"],["shoot again","আবার shoot করুন"],
["Caught!","ধরেছেন!"],["The fish escaped!","মাছ পালিয়ে গেছে!"],["escaped!","পালিয়ে গেছে!"],
["Rocket is flying… cash out!","Rocket উড়ছে… cash out করুন!"],["Rocket is flying…","Rocket উড়ছে…"],
["Place your bet and press DEAL","Bet বসিয়ে DEAL চাপুন"],
["Cash out before the rocket flies away","Rocket উড়ার আগেই cash out করুন"],
["Place your bet and press LAUNCH","Bet দিয়ে LAUNCH চাপুন"],
["Player / Banker / Tie — closest to 9 wins","প্লেয়ার / ব্যাংকার / টাই — 9-এর কাছাকাছি জিতবে"],
["Face cards = 0, total = sum % 10. Natural 8/9 wins instantly. Player draws a 3rd card on 0–5.",
 "Face cards = 0, total = sum % 10. Natural 8/9 সঙ্গে সঙ্গে জেতে। Player 0–5 হলে 3rd card নেয়।"],
["Temple slot — match 3 for a big win, random multiplier orbs on wins!",
 "Temple slot — 3 মিললেই বড় জয়, জয়ে random multiplier orb!"],
["Which side will match the joker's rank first?","জোকার কার্ডের rank কোন পাশে আগে আসবে?"],
["Click a fish to shoot — catch it and get paid!","মাছে click করে shoot করুন — ধরলেই payout!"],
["Tap a fish = 1 shot = your bet","মাছে tap = 1 shot = আপনার bet"],
["Small fish are easy to catch; big fish are harder but pay more. Every shot costs your bet; a catch returns bet × multiplier.",
 "ছোট মাছ সহজে ধরা পড়ে, বড় মাছ কঠিন কিন্তু payout বেশি। প্রতিটা shot-এ bet কাটবে, ধরলে bet × multiplier ফেরত।"],
["The wheel spins — the multiplier it stops on is your payout","Wheel ঘুরবে — যে multiplier-এ থামবে তাই payout"],
["Total of 3 dice — Big (11–17) or Small (4–10)? A triple beats both",
 "3 dice-এর total — Big (11–17) না Small (4–10)? Triple হলে দুটোই হারে"],
["Tie returns your bet.","Tie হলে bet ফেরত।"],
["Press SEE to view your cards","কার্ড দেখতে SEE চাপুন"],
["Dealer's cards are hidden","Dealer-এর কার্ড লুকানো"],
["Dealer is revealing cards…","Dealer কার্ড খুলছে…"],
["total stake","মোট stake"],["your stake","আপনার stake"],
["Fold — lost ","Fold — হারলেন "],["Dealer's cards were not shown.","Dealer-এর কার্ড দেখানো হয়নি।"],
["vs your ","vs আপনার "],[" matched (","-এ match ("],[" matched","-এ match হয়েছে"],
[" cards dealt — "," cards-এ শেষ — "],[" cards dealt. Returned "," cards-এ শেষ। ফেরত "],
["Too many cards — bet returned ","অনেক কার্ড হয়ে গেছে — bet ফেরত "],
["stopped on a segment!","segment-এ থেমেছে!"],["segment — lost ","segment — হারলেন "],
["stopped at ","এ থেমেছে (segment "],["(bet returned, break-even)","(bet ফেরত সমান)"],
["Pick an amount. On a win, return = stake back + profit.","একটা amount বেছে নিন। জিতলে ফেরত = stake ফেরত + profit।"],
["Return = stake back + profit. Your balance only gains the profit — the stake is your own money coming back.",
 "ফেরত = stake ফেরত + profit। ব্যালেন্স বাড়ে শুধু profit-টুকুই — stake আপনার নিজের টাকাই ফিরে আসে।"],
["Play with your balance. Deposit and withdraw through your agent.","Balance দিয়ে খেলুন। Deposit ও Withdraw এজেন্টের মাধ্যমে।"],
["Golden cards turn WILD on a win","গোল্ডেন কার্ড জিতলে WILD হয়ে যায়"],
["Combo multipliers","কম্বো মাল্টিপ্লায়ার"],["with BUY BONUS","BUY BONUS দিয়ে সরাসরি ফ্রি স্পিন"],
["8+ of a kind anywhere = win","8+ একই symbol যেকোনো জায়গায় = জয়"],
["New symbols drop in on a tumble","Tumble-এ নতুন symbol পড়ে"],
["a multiplier orb can land on a win","জয়ে multiplier orb আসতে পারে"],
["the global multiplier keeps growing","global multiplier বাড়তে থাকে"],
["Win orb chance","Win-এ orb chance"],["up to ","পর্যন্ত"],
["if it stops on the 0 segment the bet is lost.","0 segment-এ থামলে bet হারবে।"],
["On a win ","জিতলে "],["returned (stake + profit), on a tie the scaled bet is returned.",
 "ফেরত (stake + profit), tie হলে scaled bet ফেরত।"],
["Your 3 cards vs Dealer","আপনার 3 card vs Dealer"],
["SCRATCH HERE","SCRATCH HERE • ঘষুন"],["Scratch! At 45% revealed it auto-reveals","ঘষুন! 45% খুললেই auto-reveal হবে"],
["BUY A CARD","BUY A CARD • কার্ড কিনুন"],
/* owner / admin / simulation */
["10 Players vs Admin — Live Simulation","১০ প্লেয়ার বনাম অ্যাডমিন — লাইভ সিমুলেশন"],
["10 players","১০ জন player"],
["— some with ৳200, some with ৳10,000 — everyone bets on the Crash game every round",
 "— কারো ব্যালেন্স ৳200, কারো ৳10,000 — সবাই প্রতি round-এ Crash গেমে bet করে"],
["with auto cash-out at 2.00×","2.00×-এ auto cash-out"],
["Some will win, some will lose, some may run out of balance. But with","করে। কেউ জিতবে, কেউ হারবে, কারো ব্যালেন্স শেষও হয়ে যেতে পারে। কিন্তু"],
["the same fixed house edge for everyone","সবার জন্য একই fixed house edge"],
["as total volume grows, the admin's","থাকায় মোট volume বাড়লে অ্যাডমিনের"],
["expected profit","প্রত্যাশিত (expected) লাভ"],
["shows up in aggregate. Run it and see for yourself.","aggregate হিসেবে বেরিয়ে আসে। চালিয়ে নিজেই দেখুন।"],
["Honest note:","সৎ কথা:"],
["in a short session the admin can lose too — if a few players win in a row, admin profit goes negative; you'll see it on the chart. The margin works",
 "short session-এ অ্যাডমিনের লসও হতে পারে — কয়েকজন প্লেয়ার পরপর জিতলে admin profit ঋণাত্মক (negative) যাবে, chart-এই দেখবেন। Margin কাজ করে"],
["over the long term, many rounds/volume (expected value)","long-term, অনেক round/volume-এ (expected value)"],
["— there is no per-round or per-day profit","— প্রতি round বা প্রতি দিনে লাভের"],
["guarantee","গ্যারান্টি না"],
["No rigging for anyone:","কারো জন্য আলাদা rigging নেই:"],
["everyone's outcome is purely random under the same fixed RTP; results never change based on anyone's balance, no bait wins, no profit caps.",
 "সবার outcome একই fixed RTP দিয়ে purely random; কারো ব্যালেন্স দেখে ফলাফল বদলানো হয় না, bait win দেওয়া হয় না, কারো profit cap করা হয় না।"],
["Bet type","Bet-এর ধরন"],["% of starting balance","শুরুর ব্যালেন্সের %"],
["Fixed ৳ for everyone","Fixed ৳ সবার"],["Bet per round (% of start)","প্রতি round bet (% of start)"],
["Bet per round (fixed ৳ — same for everyone)","প্রতি round bet (fixed ৳ — সবার একই)"],
["(= the Admin margin above, same for everyone)","(= উপরের Admin margin, সবার জন্য একই)"],
["Total rounds","মোট round"],["ROUNDS (every active player bets each round)","ROUNDS (প্রতি round-এ সব active player bet করে)"],
["Run simulation","সিমুলেশন চালান"],
["Set the options and press Run — all 10 will win and lose, and the aggregate line moves live.",
 "সেটিং ঠিক করে Run চাপুন — ১০ জনই জিতবে-হারবে, aggregate লাইন live নড়বে।"],
["Admin total profit (aggregate)","অ্যাডমিনের মোট লাভ (Admin profit, aggregate)"],
["Total player balance","সব প্লেয়ারের মোট ব্যালেন্স (Total player balance)"],
["Both lines on the same ৳ scale","দুই লাইন একই ৳ স্কেলে"],
["Rounds played","ROUND চলেছে"],["Total wins / losses (all players)","মোট জয় / হার (সব player)"],
["Total wagered (all bets)","মোট wagered (সবার bet জমা)"],
["Total paid out (returned to players)","মোট paid out (playerরা ফেরত পেয়েছে)"],
["Actual RTP","প্রকৃত RTP (ACTUAL)"],
["Total player balance (FINAL)","সব player-এর মোট ব্যালেন্স (FINAL)"],
["Admin total profit (FINAL)","অ্যাডমিনের মোট লাভ (FINAL)"],
["Expected admin profit (edge × wagered)","প্রত্যাশিত admin লাভ (edge × wagered)"],
["Active / out-of-balance players","Active / ব্যালেন্স-শেষ player"],
["Each player's status — same edge, different results (purely random)",
 "প্রতি player-এর অবস্থা — একই edge, কিন্তু ফলাফল সবার আলাদা (purely random)"],
["Wins/Losses","জয়/হার"],
["Last 10 rounds (aggregate — all active players)","শেষ ১০টি round (aggregate — সব active player মিলিয়ে)"],
["Admin profit","অ্যাডমিন লাভ"],
["No rounds yet — press Run and the last 10 rounds appear here.",
 "এখনো কোনো round চলেনি — Run চাপলে শেষ ১০টি round এখানে আসবে।"],
["Check the math (aggregate):","হিসাব মিলিয়ে দেখুন (aggregate):"],
["Admin profit = total wagered − total paid out","Admin profit = মোট wagered − মোট paid out"],
["All players' final total = total start (","সব player-এর মোট final = মোট start ("],
["Per bet:","প্রতি bet:"],["if crash ≥ 2.00× the player gets 2× back (win); crash before that and the bet is lost.",
 "crash ≥ 2.00× হলে player 2× ফেরত পায় (জয়), তার আগে crash হলে bet হারায়।"],
["each player's win chance is ","প্রত্যেকের জয়ের সম্ভাবনা "],
["per ৳100 wagered, on average ৳","প্রতি ৳100 wagered-এ গড়ে ৳"],
["returns to players, ৳","playerদের কাছে ফেরত, ৳"],["stays with the admin.","admin-এর কাছে থাকে।"],
["The same edge for all 10; outcomes never change based on balance or identity — so some end in profit, some in loss, and the admin picture clears up at total volume.",
 "১০ জনের সবার জন্য একই edge; কারো ব্যালেন্স বা পরিচয় দেখে outcome বদলায় না — তাই কেউ লাভে, কেউ লসে থাকবেই, admin-এর ছবিটা পরিষ্কার হয় মোট volume-এ।"],
["Reset done — set the options and press Run. All 10 will win and lose, and the aggregate line moves live.",
 "Reset হয়েছে — সেটিং ঠিক করে Run চাপুন। ১০ জনই জিতবে-হারবে, aggregate লাইন live নড়বে।"],
["Top up the out-of-balance players and continue","ব্যালেন্স-শেষ জনকে top-up দিয়ে চালিয়ে যান"],
["Done — ","শেষ — "],["rounds, ","round, মোট "],["players finished in profit","জন player লাভে শেষ করেছে"],
["players out of balance","জনের ব্যালেন্স শেষ"],
["Still, the admin lost ","তবু অ্যাডমিনের লস "],
["this proves it: in a short session the edge does not guarantee profit. Run more rounds/volume and the line pulls toward the expected value.",
 "এটাই প্রমাণ: short session-এ edge লাভ গ্যারান্টি করে না। বেশি round/volume চালালে লাইন প্রত্যাশিত মানের দিকে টানে।"],
["Admin total profit ","অ্যাডমিনের মোট লাভ "],["expected ","প্রত্যাশিত ছিল "],
["Some won, some lost — the margin built up from total volume without rigging anyone's round.",
 "কেউ জিতেছে, কেউ হেরেছে — কারো round rig না করেই margin জমেছে মোট volume থেকে।"],
["All 10 players are out of balance — at round ","সব ১০ জন player-এর ব্যালেন্স শেষ — round "],
["before the rounds finished). Admin total profit is now ","round শেষ হওয়ার আগেই)। অ্যাডমিনের মোট লাভ এখন "],
["Top up to run the remaining rounds, or Reset.","চাইলে top-up দিয়ে বাকি round চালিয়ে দেখুন, অথবা Reset করুন।"],
["Running… round ","চলছে… round "],["admin ","অ্যাডমিন "],
["Starting — the same edge for all 10: ","শুরু হচ্ছে — ১০ জনের সবার জন্য একই edge "],
["every bet independent random.","প্রতি bet independent random।"],
["Paused. Press Resume to continue.","থেমেছে। Resume চাপলে আবার চলবে।"],
["Running again…","আবার চলছে…"],["added (","যোগ হয়েছে ("],["players) — remaining rounds running…","জনকে) — বাকি round চলছে…"],
["Out of balance (round ","ব্যালেন্স শেষ (round "],
["How the margin works:","মার্জিন কীভাবে কাজ করে:"],
["House edge % is the long-term RTP","House edge % হলো দীর্ঘমেয়াদি RTP"],
["for example, 5% edge means over thousands of bets about 95% of total wagered returns to players and the house keeps 5%.",
 "যেমন edge 5% মানে হাজারো বেটে মোট ওয়েজারের প্রায় 95% প্লেয়ারদের কাছে ফেরত যায়, 5% হাউস রাখে।"],
["Profit is not guaranteed every round","প্রতি রাউন্ডে লাভ গ্যারান্টি নয়"],
["a player can win big in a round, and in another round the house keeps more. Edge, max cap, per-game min/max and enable/disable can be changed live below and apply to every game's math instantly.",
 "কোনো রাউন্ডে প্লেয়ার বড় জিততেই পারে, আবার কোনো রাউন্ডে হাউস বেশি রাখে। Edge, max cap, per-game min/max ও enable/disable নিচে থেকে লাইভ বদলানো যায়, সব গেমের গণিতে সঙ্গে সঙ্গে প্রয়োগ হয়।"],
/* ledger / api */
["session token verification","session token যাচাই"],["current balance","বর্তমান ব্যালেন্স"],
["bet stake deducted (unique transaction_uuid)","bet-এর stake কাটা (unique transaction_uuid)"],
["win credited (with the debit UUID as reference)","জয় যোগ (debit-এর UUID reference সহ)"],
["debit returned on a failed/disconnected round","ব্যর্থ/বিচ্ছিন্ন রাউন্ডে debit ফেরত"],
/* word-level fallbacks (longest BN first at runtime) */
["admin's","অ্যাডমিনের"],["admin","অ্যাডমিন"],["agent's","এজেন্টের"],["agent","এজেন্ট"],
["balance","ব্যালেন্স"],["total","মোট"],["profit","লাভ"],["loss","লস"],["win/loss","জয়/হার"],
["rounds","রাউন্ড"],["round","রাউন্ড"],["games","গেম"],["game","গেম"],["players","প্লেয়ার"],
["player","প্লেয়ার"],["request","রিকোয়েস্ট"],["user","ইউজার"],["account","অ্যাকাউন্ট"],
["actual RTP","প্রকৃত RTP"],["returned","ফেরত"],["lost","হারলেন"],["won","জিতেছে"],["Log In", "লগইন করুন"],["No account? Tap", "অ্যাকাউন্ট নেই? উপরে"],["above to create a new account.", "চাপ দিয়ে নতুন অ্যাকাউন্ট তৈরি করুন।"],["Your new account balance starts at", "নতুন অ্যাকাউন্টের ব্যালেন্স"],["Send a deposit request and it goes to your agent — once the agent approves, money is added to your balance.", "থেকে শুরু হবে। QR স্ক্যান করে পেমেন্ট করে Amount ও Transaction ID Submit করুন — verify হলেই ব্যালেন্সে টাকা যোগ হবে।"],["Choose an agent, amount and payment method, then send the request —", "এজেন্ট, amount আর payment method বেছে রিকোয়েস্ট পাঠান —"],["is selected by default", "ডিফল্ট সিলেক্ট করা আছে"],["Once the agent approves, money moves from the agent's balance to yours.", "এজেন্ট approve করলে তার ব্যালেন্স থেকে আপনার ব্যালেন্সে টাকা যাবে।"],["For a deposit,", "Deposit-এর জন্য"],["send a request to your agent", "এজেন্টের কাছে রিকোয়েস্ট"],["Once the agent approves, money is added to your balance.", "পাঠান। এজেন্ট approve করলেই ব্যালেন্সে টাকা যোগ হবে।"],[" matched!", "-এ match!"],["you lost", "আপনি হারলেন"],["e.g.", "যেমন"],["Active", "সক্রিয়"],["Not set", "সেট নেই"],["House edge % is the", "House edge % হলো"],["long-term RTP", "দীর্ঘমেয়াদি RTP"],["on a win,", "Win-এ"],["match 3 for a big win", "3 মিললেই বড় জয়"],["on a win", "জয়ে"],["%, each player's win chance is", "% হলে প্রত্যেকের জয়ের সম্ভাবনা"],["out-of-balance", "ব্যালেন্স-শেষ"],["players — top up and continue", "জনকে top-up দিয়ে চালিয়ে যান"],["Still,", "তবু"],["All 10 players are out of balance", "সব ১০ জন player-এর ব্যালেন্স শেষ"],["paused. Press Resume to continue.", "-এ থেমেছে। Resume চাপলে আবার চলবে।"],["'s balance is not enough (", "-এর ব্যালেন্স যথেষ্ট নয় ("],["Don't show next time", "পরের বার দেখাবেন না"]]);
/* ===== Dec 21: strict EN/BN separation — payment, OTP, profile, updates,
   agent/admin panels. EN source -> pure BN; mixed source aliases are
   handled by pureBn()/alias pairs below. ===== */
PAIRS=PAIRS.concat([
["Deposit","ডিপোজিট"],["Withdraw","উত্তোলন"],["Profile","প্রোফাইল"],["History","হিস্ট্রি"],
["Amount","পরিমাণ"],["AMOUNT","পরিমাণ"],["Transaction ID","লেনদেন আইডি"],["TRANSACTION ID","লেনদেন আইডি"],
["Sender Number","প্রেরকের নম্বর"],["SENDER NUMBER","প্রেরকের নম্বর"],["Account Name","অ্যাকাউন্টের নাম"],
["ACCOUNT NAME","অ্যাকাউন্টের নাম"],["Account Password","অ্যাকাউন্ট পাসওয়ার্ড"],["ACCOUNT PASSWORD","অ্যাকাউন্ট পাসওয়ার্ড"],
["Number","নম্বর"],["NUMBER","নম্বর"],["Your Number","আপনার নম্বর"],["Wallet Address","ওয়ালেট ঠিকানা"],
["WALLET ADDRESS","ওয়ালেট ঠিকানা"],["Withdraw Option","উত্তোলনের মাধ্যম"],["WITHDRAW OPTION","উত্তোলনের মাধ্যম"],
["Payment Method","পেমেন্টের মাধ্যম"],["PAYMENT METHOD","পেমেন্টের মাধ্যম"],
["Pay with Bangla QR","বাংলা কিউআর দিয়ে পেমেন্ট করুন"],
["This is Bangla QR — you can scan and pay from any Bank or MFS app.","এটা বাংলা কিউআর — সব ব্যাংক ও এমএফএস অ্যাপ থেকে স্ক্যান করে পেমেন্ট করা যাবে।"],
["Only deposit with Bangla QR.","শুধু বাংলা কিউআর দিয়ে ডিপোজিট করুন।"],
["Withdraw through MFS, PSP, Crypto (USDT) or Bank — any method.","এমএফএস, পিএসপি, ক্রিপ্টো (ইউএসডিটি) অথবা ব্যাংক — যেকোনো মাধ্যমে উত্তোলন করুন।"],
["Give these details after payment","পেমেন্টের পর এই তথ্যগুলো দিন"],
["When the payment confirmation SMS arrives from TallyPay it will auto verify. If the SMS does not match, the request stays PENDING and will be verified manually.","ট্যালিপে থেকে পেমেন্ট নিশ্চিতকরণ এসএমএস পেলেই নিজে থেকে যাচাই হবে। এসএমএস না মিললে রিকোয়েস্ট অপেক্ষমাণ থাকবে এবং হাতে যাচাই করা হবে।"],
["My Deposit Requests","আমার ডিপোজিট রিকোয়েস্ট"],
["No deposit request yet — pay on Bangla QR and submit Amount, Transaction ID and Sender Number; once verified it will show APPROVED here.","এখনো কোনো ডিপোজিট রিকোয়েস্ট নেই — বাংলা কিউআরে পেমেন্ট করে পরিমাণ, লেনদেন আইডি ও প্রেরকের নম্বর জমা দিন, যাচাই হলে এখানে অনুমোদিত দেখাবে।"],
["All your withdrawal requests stay here with their status.","আপনার সব উত্তোলন রিকোয়েস্ট এখানে অবস্থাসহ থাকবে।"],
["Choose the method, give the correct account details, then confirm with your account password. The amount is held as soon as you send the request — once approved, money is sent to that account; if rejected, it returns to your balance.","মাধ্যম বেছে সঠিক অ্যাকাউন্ট তথ্য দিন, তারপর অ্যাকাউন্ট পাসওয়ার্ড দিয়ে নিশ্চিত করুন। রিকোয়েস্ট পাঠালেই পরিমাণ আটকে যাবে — অনুমোদন হলে ওই অ্যাকাউন্টে টাকা পাঠানো হবে, বাতিল হলে ব্যালেন্সে ফেরত আসবে।"],
["Search / choose an agent","এজেন্ট খুঁজুন / বেছে নিন"],["AGENT","এজেন্ট"],
["Email not added","ইমেইল যোগ করা নেই"],["Verify Email","ইমেইল যাচাই করুন"],
["Reset Password","পাসওয়ার্ড বদলান"],["Verify and open account","যাচাই করে অ্যাকাউন্ট খুলুন"],
["Send OTP to Email","ইমেইলে ওটিপি পাঠান"],["Send OTP and Create Account","ওটিপি পাঠিয়ে অ্যাকাউন্ট তৈরি করুন"],
["Send Reset Code","বদলের কোড পাঠান"],["Forgot password?","পাসওয়ার্ড ভুলে গেছেন?"],
["Contact","যোগাযোগ"],["Support","সাপোর্ট"],
["Account created:","অ্যাকাউন্ট তৈরি হয়েছে:"],["Login:","লগইন:"],
["balance 0 — deposit with QR","ব্যালেন্স ০ — কিউআর দিয়ে ডিপোজিট করুন"],
["Enter a correct 11-digit","সঠিক ১১ সংখ্যার"],["number — starting with 01.","নম্বর দিন — ০১ দিয়ে শুরু।"],
["Enter the account holder name.","অ্যাকাউন্টধারীর নাম দিন।"],["Enter the account name.","অ্যাকাউন্টের নাম দিন।"],
["Enter the bank name.","ব্যাংকের নাম দিন।"],["Enter the branch name.","শাখার নাম দিন।"],
["Enter the 9-digit routing number.","৯ সংখ্যার রাউটিং নম্বর দিন।"],
["Enter a correct bank account number.","সঠিক ব্যাংক অ্যাকাউন্ট নম্বর দিন।"],
["Enter a correct PSP number / account.","সঠিক পিএসপি নম্বর / অ্যাকাউন্ট দিন।"],
["Enter a correct USDT wallet address.","সঠিক ইউএসডিটি ওয়ালেট ঠিকানা দিন।"],
["Account password did not match — try again. No money was held.","অ্যাকাউন্ট পাসওয়ার্ড মেলেনি — আবার চেষ্টা করুন। কোনো টাকা আটকানো হয়নি।"],
["Enter your account password to confirm.","নিশ্চিত করতে আপনার অ্যাকাউন্ট পাসওয়ার্ড দিন।"],
["Withdraw request sent!","উত্তোলন রিকোয়েস্ট পাঠানো হয়েছে!"],
["Withdraw cancelled —","উত্তোলন বাতিল হয়েছে —"],
["Withdrawal request cancelled — held amount returned to balance","উত্তোলন রিকোয়েস্ট বাতিল — আটকানো পরিমাণ ব্যালেন্সে ফেরত"],
["Insufficient balance — withdrawable:","ব্যালেন্স যথেষ্ট নয় — উত্তোলনযোগ্য আছে"],
["Password must be at least 4 characters.","পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের দিন।"],
["Only user login is available on this page.","এই পেজে শুধু ব্যবহারকারী লগইন হবে।"],
["This username already exists — log in, or choose another username.","এই ব্যবহারকারীর নাম আগেই আছে — লগইন করুন, অথবা অন্য নাম নিন।"],
["Username or password did not match — try again, or create a new account.","ব্যবহারকারীর নাম বা পাসওয়ার্ড মেলেনি — আবার চেষ্টা করুন, অথবা নতুন অ্যাকাউন্ট তৈরি করুন।"],
["The two passwords did not match — please re-enter.","দুইটা পাসওয়ার্ড মেলেনি — আবার লিখুন।"],
["Username must be 3-24 characters — English letters, numbers, _ . - only.","ব্যবহারকারীর নাম ৩–২৪ অক্ষরের হবে — শুধু ইংরেজি অক্ষর, সংখ্যা, _ . - ব্যবহার করুন।"],
["No account? Tap Create Account above to create a new account.","অ্যাকাউন্ট নেই? উপরে অ্যাকাউন্ট তৈরি চাপ দিয়ে নতুন অ্যাকাউন্ট তৈরি করুন।"],
["Log in and play — wallet, deposit and withdrawal are right here.","লগইন করে গেম খেলুন — ওয়ালেট, ডিপোজিট ও উত্তোলন এখানেই।"],
["User Login","ব্যবহারকারী লগইন"],["Go to Game Lobby","গেম লবিতে যান"],
["My History (Deposit / Withdrawal / Transfer)","আমার হিস্ট্রি (ডিপোজিট / উত্তোলন / ট্রান্সফার)"],
["Game Wallet Ledger","গেম ওয়ালেট লেজার"],["Withdrawal Record — my withdrawal history","উত্তোলনের রেকর্ড — আমার উত্তোলনের হিস্ট্রি"],
["All","সব"],["Pending","অপেক্ষমাণ"],["PENDING","অপেক্ষমাণ"],["Approved","অনুমোদিত"],["APPROVED","অনুমোদিত"],
["Rejected","বাতিল"],["REJECTED","বাতিল"],["Failed","ব্যর্থ"],["FAILED","ব্যর্থ"],["Declined","বাতিল"],["DECLINED","বাতিল"],
["Success","সফল"],["Request sent successfully","রিকোয়েস্ট সফলভাবে পাঠানো হয়েছে"],
/* ng-connect errors / toasts */
["Agent balance is not enough","এজেন্ট ব্যালেন্স যথেষ্ট নয়"],
["Agent not found — create an agent from Admin","এজেন্ট পাওয়া যায়নি — অ্যাডমিন থেকে এজেন্ট তৈরি করুন"],
["Master Agent not found","মাস্টার এজেন্ট পাওয়া যায়নি"],
["User not found","ব্যবহারকারী পাওয়া যায়নি"],["Real user not found — refresh","আসল ব্যবহারকারী পাওয়া যায়নি — আবার লোড করুন"],
["Username already exists","ব্যবহারকারীর নাম আগেই আছে"],
["Username or password did not match","ব্যবহারকারীর নাম বা পাসওয়ার্ড মেলেনি"],
["Enter a correct username","সঠিক ব্যবহারকারীর নাম দিন"],["Enter a correct email","সঠিক ইমেইল দিন"],
["Password must be at least 6 characters","পাসওয়ার্ড কমপক্ষে ৬ অক্ষর"],
["Promo code not found","প্রোমো কোড পাওয়া যায়নি"],["Your promo code is your username. Give your username when a user opens an account. The user ID syncs under you automatically, and you earn 5% commission from admin profit on their gameplay.","আপনার প্রোমো কোডই আপনার ব্যবহারকারীর নাম। ব্যবহারকারী অ্যাকাউন্ট খোলার সময় আপনার ব্যবহারকারীর নাম দিন। ব্যবহারকারীর আইডি নিজে থেকেই আপনার অধীনে যুক্ত হবে, আর তার খেলা থেকে প্রশাসকের লাভের ৫% কমিশন আপনি পাবেন।"],["Promo code is the agent username.","প্রোমো কোড হলো এজেন্টের ব্যবহারকারীর নাম।"],["their username is their promo code.","তার ব্যবহারকারীর নামই তার প্রোমো কোড।"],["Enter the agent username as promo code — your account will sync under that agent.","এজেন্টের ব্যবহারকারীর নাম প্রোমো কোড হিসেবে দিন — আপনার অ্যাকাউন্ট ওই এজেন্টের অধীনে যুক্ত হবে।"],["Agent username / promo code (optional)","এজেন্টের ব্যবহারকারীর নাম / প্রোমো কোড (ঐচ্ছিক)"],
["Enter the Transaction ID correctly","লেনদেন আইডি ঠিকমতো দিন"],
["Enter the Sender Number correctly","প্রেরকের নম্বর ঠিকমতো দিন"],
["This Transaction ID was already submitted","এই লেনদেন আইডি আগেই পাঠানো হয়েছে"],
["Give bank holder, account, bank, branch and 9-digit routing correctly","ব্যাংকধারী, অ্যাকাউন্ট, ব্যাংক, শাখা ও ৯ সংখ্যার রাউটিং ঠিকমতো দিন"],
["Give the withdraw account details correctly","উত্তোলন অ্যাকাউন্ট তথ্য ঠিকমতো দিন"],
["Open an account with Email OTP","ইমেইল ওটিপি দিয়ে অ্যাকাউন্ট খুলুন"],
["Email service is not set up yet — Contact:","ইমেইল সেবা এখনো চালু হয়নি — যোগাযোগ:"],
["Email could not be sent — try again","ইমেইল পাঠানো যায়নি — আবার চেষ্টা করুন"],
["OTP code did not match — check again","ওটিপি কোড মেলেনি — আবার দেখুন"],
["OTP expired — send a new code","ওটিপির মেয়াদ শেষ — নতুন কোড পাঠান"],
["Too many attempts — try again after a while","অনেকবার চেষ্টা হয়েছে — কিছুক্ষণ পর আবার চেষ্টা করুন"],
["Wait a little — a new code can be sent after 60 seconds","একটু অপেক্ষা করুন — ৬০ সেকেন্ড পর আবার কোড পাঠানো যাবে"],
["This email is already used","এই ইমেইল আগেই ব্যবহার হয়েছে"],
["This account cannot be used on this page","এই পেজে এই অ্যাকাউন্ট চলবে না"],
["This account has no permission","এই অ্যাকাউন্টে অনুমতি নেই"],
["Log in again","আবার লগইন করুন"],["Insufficient balance","ব্যালেন্স যথেষ্ট নয়"],
["You cannot block yourself","নিজেকে ব্লক করা যাবে না"],["You cannot remove yourself","নিজেকে সরানো যাবে না"],
["Enter a correct Unique ID (NG-000123)","সঠিক অনন্য আইডি দিন (NG-000123)"],
["Choose a sub-agent and amount","উপ-এজেন্ট ও পরিমাণ বেছে নিন"],
["Commission +","কমিশন +"],["Balance","ব্যালেন্স"],
/* app updates */
["App Update","অ্যাপ আপডেট"],["Check for Update","আপডেট চেক করুন"],["Checking for update…","আপডেট চেক করা হচ্ছে…"],
["Checking…","চেক হচ্ছে…"],["Update Now","এখনই আপডেট করুন"],["Check Again","আবার চেক করুন"],
["New update available!","নতুন আপডেট এসেছে!"],["Your app is up to date","আপনার অ্যাপ আপডেট আছে"],
["You already have the latest version.","আপনার কাছে সর্বশেষ সংস্করণই আছে।"],
["Latest version v","সর্বশেষ সংস্করণ v"],["latest v","সর্বশেষ v"],["Android App","অ্যান্ড্রয়েড অ্যাপ"],["App","অ্যাপ"],["Web","ওয়েব"],
["Download App","অ্যাপ ডাউনলোড করুন"],["Download the app","অ্যাপ ডাউনলোড করুন"],
["Check whether a new version of the app has arrived.","অ্যাপের নতুন সংস্করণ এসেছে কিনা চেক করুন।"],
["A new version of the app has arrived. Update now for the latest games and fixes.","অ্যাপের নতুন সংস্করণ এসেছে। সর্বশেষ গেম ও ঠিকঠাক পেতে এখনই আপডেট করুন।"],
["You are using the app","আপনি অ্যাপ ব্যবহার করছেন"],["Please wait a moment.","একটু অপেক্ষা করুন।"],
["Get the mobile app for fast loading and the same account.","দ্রুত লোড ও একই অ্যাকাউন্টের জন্য মোবাইল অ্যাপ নিন।"],
["Tap the button below to download the New JILI Games app.","নিচের বাটনে ট্যাপ করে New JILI Games অ্যাপ ডাউনলোড করুন।"],
["Tap the button below to install the app on your home screen. If no install option appears, tap “Add to Home screen” from the browser menu (⋮).","নিচের বাটনে ট্যাপ করে হোম স্ক্রিনে অ্যাপ বসান। বসানোর অপশন না এলে ব্রাউজার মেনু (⋮) থেকে “হোম স্ক্রিনে যোগ করুন” ট্যাপ করুন।"],
["Install the app via browser menu (⋮) → Add to Home screen.","ব্রাউজার মেনু (⋮) → হোম স্ক্রিনে যোগ করুন দিয়ে অ্যাপ বসান।"],
["Categories","ক্যাটাগরি"],["CATEGORIES","ক্যাটাগরি"],["Live Casino","লাইভ ক্যাসিনো"],["Hot Games","হট গেমস"],["Originals","অরিজিনালস"],["Slots","স্লটস"],
["Search Games","গেম খুঁজুন"],["Wallet Ledger","ওয়ালেট লেজার"],
["View full Wallet Ledger","সম্পূর্ণ ওয়ালেট লেজার দেখুন"],
/* agent panel */
["Agent Login","এজেন্ট লগইন"],["Agent Panel","এজেন্ট প্যানেল"],["Login to Agent Panel","এজেন্ট প্যানেলে লগইন করুন"],
["Sign in with your agent account to open the panel.","প্যানেল খুলতে আপনার এজেন্ট অ্যাকাউন্ট দিয়ে লগইন করুন।"],
["Agent ID","এজেন্ট আইডি"],["Enter agent ID","এজেন্ট আইডি দিন"],["Enter password","পাসওয়ার্ড দিন"],
["Wrong agent ID or password. Try again.","ভুল এজেন্ট আইডি বা পাসওয়ার্ড। আবার চেষ্টা করুন।"],
["Welcome back, agent.","ফিরে আসায় স্বাগতম, এজেন্ট।"],["Dashboard","ড্যাশবোর্ড"],["Users","ব্যবহারকারী"],
["Requests","রিকোয়েস্ট"],["Commission","কমিশন"],["Team / Hierarchy","দল / ধাপ"],["Ledger","লেজার"],
["Agent Balance","এজেন্ট ব্যালেন্স"],["Commission wallet","কমিশন ওয়ালেট"],["Commission Wallet","কমিশন ওয়ালেট"],
["Total Users","মোট ব্যবহারকারী"],["Pending Requests","অপেক্ষমাণ রিকোয়েস্ট"],["Pending requests","অপেক্ষমাণ রিকোয়েস্ট"],
["Commission Earned (5%)","অর্জিত কমিশন (৫%)"],["Total Earned","মোট অর্জিত"],["Recent Activity","সাম্প্রতিক কাজ"],
["View all","সব দেখুন"],["No pending requests. New user requests will show here.","কোনো অপেক্ষমাণ রিকোয়েস্ট নেই। নতুন ব্যবহারকারী রিকোয়েস্ট এখানে দেখাবে।"],
["No activity yet.","এখনো কোনো কাজ নেই।"],["All Users","সব ব্যবহারকারী"],["Search user...","ব্যবহারকারী খুঁজুন..."],
["No users found. Create your first user from the form.","কোনো ব্যবহারকারী পাওয়া যায়নি। ফর্ম থেকে প্রথম ব্যবহারকারী তৈরি করুন।"],
["Create New User","নতুন ব্যবহারকারী তৈরি করুন"],["Create User","ব্যবহারকারী তৈরি করুন"],
["Create users and deposit balance to them","ব্যবহারকারী তৈরি করুন ও তাদের ব্যালেন্স ডিপোজিট করুন"],
["Full name","পুরো নাম"],["Username","ব্যবহারকারীর নাম"],["Password","পাসওয়ার্ড"],
["First deposit (৳) — optional","প্রথম ডিপোজিট (৳) — ঐচ্ছিক"],["Set a password","পাসওয়ার্ড দিন"],
["Create users and deposit balance to them from your agent balance. User passwords are private and are never shown here — use Reset Password to set a new one.","আপনার এজেন্ট ব্যালেন্স থেকে ব্যবহারকারী তৈরি করুন ও ডিপোজিট করুন। ব্যবহারকারীর পাসওয়ার্ড গোপন এবং এখানে কখনো দেখানো হয় না — নতুন দিতে পাসওয়ার্ড বদল ব্যবহার করুন।"],
["Deposit & Withdraw Requests","ডিপোজিট ও উত্তোলন রিকোয়েস্ট"],
["Approve deposit & withdraw requests with Bangla QR","বাংলা কিউআর দিয়ে ডিপোজিট ও উত্তোলন রিকোয়েস্ট অনুমোদন করুন"],
["All","সব"],["Deposits","ডিপোজিট"],["Withdraws","উত্তোলন"],["No requests in this list.","এই তালিকায় কোনো রিকোয়েস্ট নেই।"],
["Commission History","কমিশন হিস্ট্রি"],["Track commission and full ledger","কমিশন ও সম্পূর্ণ লেজার দেখুন"],
["Commission Rate","কমিশন হার"],["Commission rate","কমিশন হার"],["Deposit / Withdraw Commission","ডিপোজিট / উত্তোলন কমিশন"],
["On every deposit you approve or send","আপনার অনুমোদন বা পাঠানো প্রতিটি ডিপোজিটে"],
["On every withdraw you approve","আপনার অনুমোদন করা প্রতিটি উত্তোলনে"],
["No commission yet. Approve a deposit to earn.","এখনো কোনো কমিশন নেই। অর্জন করতে ডিপোজিট অনুমোদন করুন।"],
["Transfer Commission to Balance","কমিশন ব্যালেন্সে পাঠান"],
["Transferred commission is added to your agent balance and can be deposited to users.","পাঠানো কমিশন আপনার এজেন্ট ব্যালেন্সে যোগ হয় এবং ব্যবহারকারীদের ডিপোজিট করা যায়।"],
["Commission transferred to balance","কমিশন ব্যালেন্সে পাঠানো হয়েছে"],
["commission added to your agent balance.","কমিশন আপনার এজেন্ট ব্যালেন্সে যোগ হয়েছে।"],
["Transactions","লেনদেন"],["Search ledger...","লেজার খুঁজুন..."],["Export CSV","সিএসভি রপ্তানি"],
["Ledger CSV downloaded.","লেজার সিএসভি ডাউনলোড হয়েছে।"],["No transactions found.","কোনো লেনদেন পাওয়া যায়নি।"],
["Every balance movement in your agent account.","আপনার এজেন্ট অ্যাকাউন্টের প্রতিটি ব্যালেন্স নড়াচড়া।"],
["My Team","আমার দল"],["My promo code","আমার প্রোমো কোড"],["Copy Code","কোড কপি করুন"],["Share","শেয়ার করুন"],["Give this code when a user opens an account. The user ID syncs under you automatically, and you earn 5% commission from admin profit on their gameplay.","ব্যবহারকারী অ্যাকাউন্ট খোলার সময় এই কোডটি দিন। ব্যবহারকারীর আইডি নিজে থেকেই আপনার অধীনে যুক্ত হবে, আর তার খেলা থেকে প্রশাসকের লাভের ৫% কমিশন আপনি পাবেন।"],["Synced users under you:","আপনার অধীনে যুক্ত ব্যবহারকারী:"],["View Team","দল দেখুন"],["Promo code copied:","প্রোমো কোড কপি হয়েছে:"],["Promo code is loading, try again in a moment.","প্রোমো কোড আসছে, একটু পরে আবার চেষ্টা করুন।"],["Sub-agent","উপ-এজেন্ট"],
["Create Agent (Master only)","এজেন্ট তৈরি করুন (শুধু মাস্টার)"],["Create Agent (5% / 5%)","এজেন্ট তৈরি করুন (৫% / ৫%)"],
["Agent username","এজেন্ট ব্যবহারকারীর নাম"],["New agent stays under you and gets their own unique promo code.","নতুন এজেন্ট আপনার অধীনে থাকবে এবং নিজের অনন্য প্রোমো কোড পাবে।"],
["Deposit to My Agent","আমার এজেন্টকে ডিপোজিট করুন"],["Deposit to User","ব্যবহারকারীকে ডিপোজিট করুন"],
["Confirm Deposit","ডিপোজিট নিশ্চিত করুন"],["Enter amount","পরিমাণ দিন"],["Payment method","পেমেন্টের মাধ্যম"],
["Amount is taken from your agent balance and added to the user. You earn 5% commission.","পরিমাণ আপনার এজেন্ট ব্যালেন্স থেকে নিয়ে ব্যবহারকারীকে যোগ করা হয়। আপনি ৫% কমিশন পাবেন।"],
["Scan the QR code to pay. The amount is taken from your agent balance and added to the user. You earn","কিউআর কোড স্ক্যান করে পেমেন্ট করুন। পরিমাণ আপনার এজেন্ট ব্যালেন্স থেকে নিয়ে ব্যবহারকারীকে যোগ করা হয়। আপনি পাবেন"],
["User Unique ID","ব্যবহারকারীর অনন্য আইডি"],["Details","বিস্তারিত"],
["User paid by QR. Approve to add this amount to the user balance.","ব্যবহারকারী কিউআর দিয়ে পেমেন্ট করেছেন। এই পরিমাণ ব্যবহারকারীর ব্যালেন্সে যোগ করতে অনুমোদন করুন।"],
["User withdraw request. Approve to take this amount from the user balance to your agent balance.","ব্যবহারকারীর উত্তোলন রিকোয়েস্ট। এই পরিমাণ ব্যবহারকারীর ব্যালেন্স থেকে আপনার এজেন্ট ব্যালেন্সে নিতে অনুমোদন করুন।"],
["Your commission on approve:","অনুমোদনে আপনার কমিশন:"],["Approve","অনুমোদন করুন"],["Reject","বাতিল করুন"],
["Block","ব্লক করুন"],["Unblock","ব্লক খুলুন"],["Remove","সরান"],["Close","বন্ধ করুন"],["Logout","লগআউট"],
["Reset Password","পাসওয়ার্ড বদলান"],["Set New Password","নতুন পাসওয়ার্ড দিন"],["New password","নতুন পাসওয়ার্ড"],
["Confirm new password","নতুন পাসওয়ার্ড আবার দিন"],["Enter new password","নতুন পাসওয়ার্ড দিন"],["Enter it again","আবার দিন"],
["Passwords do not match. Enter the same password twice.","পাসওয়ার্ড মেলেনি। একই পাসওয়ার্ড দুইবার দিন।"],
["Password must be at least 4 characters.","পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।"],
["Password reset for","পাসওয়ার্ড বদল হয়েছে"],["Set a new password for","নতুন পাসওয়ার্ড দিন"],
["Share the new password with the user privately.","নতুন পাসওয়ার্ড ব্যবহারকারীকে গোপনে জানান।"],
["The current password is private and cannot be viewed — resetting replaces it.","বর্তমান পাসওয়ার্ড গোপন এবং দেখা যায় না — বদলালে নতুনটা বসবে।"],
["Create a user first, then deposit.","আগে ব্যবহারকারী তৈরি করুন, তারপর ডিপোজিট করুন।"],
["Select a user first.","আগে ব্যবহারকারী বেছে নিন।"],["Minimum deposit is ৳10.","সর্বনিম্ন ডিপোজিট ৳১০।"],
["Not enough agent balance to approve","অনুমোদনের জন্য এজেন্ট ব্যালেন্স যথেষ্ট নয়"],
["Not enough agent balance. Your balance is","এজেন্ট ব্যালেন্স যথেষ্ট নয়। আপনার ব্যালেন্স"],
["Request rejected.","রিকোয়েস্ট বাতিল হয়েছে।"],["This user no longer exists.","এই ব্যবহারকারী আর নেই।"],
["is blocked. Unblock the user first.","ব্লক করা আছে। আগে ব্যবহারকারীর ব্লক খুলুন।"],
["is now","এখন"],["blocked","ব্লক করা"],["active","সক্রিয়"],["Unknown user","অজানা ব্যবহারকারী"],
["user","ব্যবহারকারী"],["users","ব্যবহারকারী"],["hr ago","ঘণ্টা আগে"],["min ago","মিনিট আগে"],["just now","এইমাত্র"],
["Reset Data","তথ্য মুছুন"],["Tap again to reset","মুছতে আবার ট্যাপ করুন"],
["Local data cleared — reloading real data.","স্থানীয় তথ্য মোছা হয়েছে — আসল তথ্য আবার লোড হচ্ছে।"],
["Deposit this balance to your users. Users cannot deposit by themselves.","এই ব্যালেন্স আপনার ব্যবহারকারীদের ডিপোজিট করুন। ব্যবহারকারীরা নিজে ডিপোজিট করতে পারে না।"],
["First deposit is taken from your agent balance and added to the user. You earn 5% commission on every deposit and withdraw. The password stays private — it is never shown in this panel after creation.","প্রথম ডিপোজিট আপনার এজেন্ট ব্যালেন্স থেকে নিয়ে ব্যবহারকারীকে যোগ করা হয়। প্রতিটি ডিপোজিট ও উত্তোলনে আপনি ৫% কমিশন পাবেন। পাসওয়ার্ড গোপন থাকে — তৈরির পর এই প্যানেলে কখনো দেখানো হয় না।"],
["Agent: Deposit 5% · Withdraw 5%. Master Agent: Deposit 8% · Withdraw 6%. Plus 5% of admin profit from your promo-code users' gameplay. Commission is added automatically. It is added to your commission wallet automatically.","এজেন্ট: ডিপোজিট ৫% · উত্তোলন ৫%। মাস্টার এজেন্ট: ডিপোজিট ৮% · উত্তোলন ৬%। সঙ্গে আপনার প্রোমো কোডের ব্যবহারকারীদের খেলা থেকে অ্যাডমিন লাভের ৫%। কমিশন নিজে থেকে যোগ হয়। এটি নিজে থেকে আপনার কমিশন ওয়ালেটে যোগ হয়।"],
["— your under agents & users. Share your promo code: users joining with it give you 5% of admin profit from their gameplay.","— আপনার অধীন এজেন্ট ও ব্যবহারকারী। আপনার প্রোমো কোড জানান: এটি দিয়ে যোগ দেওয়া ব্যবহারকারীরা তাদের খেলা থেকে অ্যাডমিন লাভের ৫% আপনাকে দেবে।"],
["Deposit • Withdraw • Users","ডিপোজিট • উত্তোলন • ব্যবহারকারী"],
["Manage your users, deposits &","আপনার ব্যবহারকারী, ডিপোজিট ও"],
["withdraw requests come to you, the agent","উত্তোলন রিকোয়েস্ট আপনার কাছে আসে, এজেন্ট"],
["in one place.","এক জায়গায়।"],["— QR code only. Approve to move the balance and earn","— শুধু কিউআর কোড। ব্যালেন্স সরাতে ও অর্জন করতে অনুমোদন করুন"],
["commission (5%)","কমিশন (৫%)"],["5% commission","৫% কমিশন"],["Date","তারিখ"],["Type","ধরন"],["Transfers","ট্রান্সফার"],
["User Deposit","ব্যবহারকারী ডিপোজিট"],["User Withdraw","ব্যবহারকারী উত্তোলন"],["Agent Deposit","এজেন্ট ডিপোজিট"],["Agent Withdraw","এজেন্ট উত্তোলন"],
/* admin panel */
["Admin login","অ্যাডমিন লগইন"],["Logged in as","লগইন করা আছে"],["House Wallet","হাউস ওয়ালেট"],
["Accounts","অ্যাকাউন্ট"],["All Accounts","সব অ্যাকাউন্ট"],["Agents","এজেন্ট"],["All Agents","সব এজেন্ট"],
["Master Agents","মাস্টার এজেন্ট"],["Master Agent","মাস্টার এজেন্ট"],["Master + Agents + Users","মাস্টার + এজেন্ট + ব্যবহারকারী"],
["Hierarchy","ধাপ"],["Games","গেম"],["Simulation","সিমুলেশন"],["House Edge / RTP","হাউস এজ / আরটিপি"],
["House edge","হাউস এজ"],["House edge %","হাউস এজ %"],["House edge percent","হাউস এজ শতাংশ"],
["RTP to players","খেলোয়াড়দের আরটিপি"],["House profit","হাউস লাভ"],["Actual RTP","প্রকৃত আরটিপি"],
["Applies to all games and the simulation.","সব গেম ও সিমুলেশনে প্রযোজ্য।"],
["Create Master Agent / Agent","মাস্টার এজেন্ট / এজেন্ট তৈরি করুন"],["Create Agent","এজেন্ট তৈরি করুন"],
["Agent name","এজেন্টের নাম"],["Set password","পাসওয়ার্ড দিন"],["Opening balance (৳)","শুরুর ব্যালেন্স (৳)"],
["Role","ভূমিকা"],["Agent (5% / 5%)","এজেন্ট (৫% / ৫%)"],["Master Agent (8% / 6%)","মাস্টার এজেন্ট (৮% / ৬%)"],
["Under Master Agent (Agent only, optional)","মাস্টার এজেন্টের অধীনে (শুধু এজেন্ট, ঐচ্ছিক)"],
["Master Agent: Deposit 8% · Withdraw 6% commission, can create Agents. Agent: Deposit 5% · Withdraw 5%. Each gets a unique promo code.","মাস্টার এজেন্ট: ডিপোজিট ৮% · উত্তোলন ৬% কমিশন, এজেন্ট তৈরি করতে পারে। এজেন্ট: ডিপোজিট ৫% · উত্তোলন ৫%। প্রত্যেকে অনন্য প্রোমো কোড পায়।"],
["No agents yet. Create the first agent above.","এখনো কোনো এজেন্ট নেই। উপরে প্রথম এজেন্ট তৈরি করুন।"],
["Deposit to Agent","এজেন্টকে ডিপোজিট করুন"],["Deposit to User","ব্যবহারকারীকে ডিপোজিট করুন"],
["Give balance directly to any user with their Unique ID.","অনন্য আইডি দিয়ে যেকোনো ব্যবহারকারীকে সরাসরি ব্যালেন্স দিন।"],
["Unique ID","অনন্য আইডি"],["Amount (৳)","পরিমাণ (৳)"],["Note (optional)","নোট (ঐচ্ছিক)"],["Note","নোট"],
["Deposit (+)","ডিপোজিট (+)"],["Deduct (−)","কাটুন (−)"],
["Add balance from the house wallet, or deduct it back.","হাউস ওয়ালেট থেকে ব্যালেন্স যোগ করুন, অথবা ফেরত কাটুন।"],
["Agent Requests","এজেন্ট রিকোয়েস্ট"],["Approve or reject agent deposit and withdraw requests.","এজেন্ট ডিপোজিট ও উত্তোলন রিকোয়েস্ট অনুমোদন বা বাতিল করুন।"],
["Latest agent deposit / withdraw requests.","সর্বশেষ এজেন্ট ডিপোজিট / উত্তোলন রিকোয়েস্ট।"],
["View all requests","সব রিকোয়েস্ট দেখুন"],["No pending requests.","কোনো অপেক্ষমাণ রিকোয়েস্ট নেই।"],["No requests here.","এখানে কোনো রিকোয়েস্ট নেই।"],
["Recent Ledger","সাম্প্রতিক লেজার"],["Latest balance movements.","সর্বশেষ ব্যালেন্স নড়াচড়া।"],
["Every balance movement, newest first.","প্রতিটি ব্যালেন্স নড়াচড়া, নতুন আগে।"],["Nothing here yet.","এখানে এখনো কিছু নেই।"],
["All types","সব ধরন"],["Agents only","শুধু এজেন্ট"],["Users only","শুধু ব্যবহারকারী"],
["Search name or username…","নাম বা ব্যবহারকারীর নাম খুঁজুন…"],["No accounts match.","কোনো অ্যাকাউন্ট মেলেনি।"],
["Status","অবস্থা"],["Time","সময়"],["Player","খেলোয়াড়"],["Bet","বাজি"],["Win","জয়"],["Wins","জয়"],["Net","নিট"],
["Wagered","বাজি ধরা"],["Total wagered (10 players)","মোট বাজি (১০ খেলোয়াড়)"],
["Returned","ফেরত"],["Returned to players","খেলোয়াড়দের ফেরত"],["Bets","বাজি"],
["Enable or disable each game and set its bet limits. Changes save instantly.","প্রতিটি গেম চালু বা বন্ধ করুন ও বাজির সীমা দিন। বদল সঙ্গে সঙ্গে সংরক্ষিত হয়।"],
["Enabled","চালু"],["Disabled","বন্ধ"],["Min bet ৳","সর্বনিম্ন বাজি ৳"],["Max bet ৳","সর্বোচ্চ বাজি ৳"],
["Max bet must be at least the min bet.","সর্বোচ্চ বাজি সর্বনিম্ন বাজির সমান বা বেশি হতে হবে।"],
["Bet per round (৳)","প্রতি রাউন্ডে বাজি (৳)"],["Rounds per player","প্রতি খেলোয়াড়ের রাউন্ড"],["Run Simulation","সিমুলেশন চালান"],
["Email OTP (Mailjet)","ইমেইল ওটিপি (মেইলজেট)"],["From Email","প্রেরকের ইমেইল"],["From Name","প্রেরকের নাম"],
["Save Email Settings","ইমেইল সেটিং সংরক্ষণ করুন"],["Save","সংরক্ষণ করুন"],["Confirm","নিশ্চিত করুন"],
["Mailjet API Key","মেইলজেট এপিআই কী"],["Mailjet Secret Key","মেইলজেট গোপন কী"],
["Mailjet API key is not set","মেইলজেট এপিআই কী দেওয়া নেই"],["Mailjet secret key is not set","মেইলজেট গোপন কী দেওয়া নেই"],
["Give the Mailjet API key + secret to send signup / password-reset OTP email. Sender: newjili@mailfence.com (must be verified in Mailjet). The key is never shown back on screen. Contact:","সাইনআপ / পাসওয়ার্ড বদলের ওটিপি ইমেইল পাঠাতে মেইলজেট এপিআই কী ও গোপন কী দিন। প্রেরক: newjili@mailfence.com (মেইলজেটে যাচাই করা থাকতে হবে)। কী কখনো পর্দায় ফেরত দেখানো হয় না। যোগাযোগ:"],
["Reset all data","সব তথ্য মুছুন"],["Commission D/W","কমিশন ডি/উ"],
["Under:","অধীনে:"],["sub-agents","উপ-এজেন্ট"],["Promo:","প্রোমো:"],["Target","লক্ষ্য"],
["Toggle","চালু/বন্ধ"],["Account","অ্যাকাউন্ট"],["Admin","অ্যাডমিন"],["Agent","এজেন্ট"],
["Agent deposit","এজেন্ট ডিপোজিট"],["Agent withdraw","এজেন্ট উত্তোলন"],["User deposit","ব্যবহারকারী ডিপোজিট"],["User withdraw","ব্যবহারকারী উত্তোলন"],["Enter","দিন"],["your","আপনার"],["Your","আপনার"],["to confirm","নিশ্চিত করতে"],["Forgot","ভুলে গেছেন"],["Give","দিন"],["directly","সরাসরি"],["any","যেকোনো"],["with","সহ"],["their","তাদের"],["No","কোনো"],["will show here","এখানে দেখাবে"],["sent","পাঠানো হয়েছে"]
]);
var BN_RE=/[\u0980-\u09FF]/;
/* Pure-BN rendering: dictionary BN entries and mixed source strings may
   contain English UI words; purify them for BN mode while keeping the
   original mixed form as an alias so EN mode still converts it fully.
   Proper nouns (New JILI, Bangla QR, bKash, Nagad, Rocket, TallyPay,
   Mailjet, game titles) are protected and may stay. */
var PROTECT=["New JILI Games","New JILI Agent","New JILI Admin","New JILI Pay","New JILI","Bangla QR","bKash","Nagad","Rocket","TallyPay","Mailjet","Super Ace","Aviator","newjili@mailfence.com","NG-"];
var PURIFY=[["Fixed","নির্দিষ্ট"],["ROUNDS","রাউন্ড"],["ROUND","রাউন্ড"],["ACTUAL","প্রকৃত"],["rig","কারসাজি"],["Edge","এজ"],["max","সর্বোচ্চ"],["min","সর্বনিম্ন"],["enable","চালু"],["disable","বন্ধ"],["UUID","ইউইউআইডি"],["of","এর"],["ACCOUNT PASSWORD","অ্যাকাউন্ট পাসওয়ার্ড"],["withdrawal records","উত্তোলনের রেকর্ড"],["cash out","ক্যাশ আউট"],["cash-out","ক্যাশ-আউট"],["Rocket","রকেট"],["rocket","রকেট"],["SCRATCH HERE","এখানে ঘষুন"],["BUY A CARD","কার্ড কিনুন"],["sum","যোগফল"],["3rd","তৃতীয়"],["dice","ডাইস"],["Dice","ডাইস"],["Triple","তিন একই"],["Tumble","টাম্বল"],["tumble","টাম্বল"],["scaled","মাপা"],["reveal","খুলে যায়"],["negative","ঋণাত্মক"],["chart","চার্ট"],["Margin","মার্জিন"],["Mines","মাইনস"],["Plinko","প্লিংকো"],["Scratch","স্ক্র্যাচ"],["• Mines",""],["• Dice",""],["• Hi-Lo",""],["• Plinko",""],["• Scratch",""],["PAYMENT METHOD","পেমেন্টের মাধ্যম"],["YOUR NUMBER","আপনার নম্বর"],["TRANSACTION","লেনদেন"],["AMOUNT","পরিমাণ"],["approval","অনুমোদন"],["provider","সরবরাহকারী"],["fee","ফি"],["Slots","স্লট"],["Cards","তাস"],["sent","পাঠানো হয়েছে"],["shot","গুলি"],["II","২"],["to","তে"],["Create Account","অ্যাকাউন্ট তৈরি"],["Withdrawal Record","উত্তোলনের রেকর্ড"],["Transaction ID","লেনদেন আইডি"],["Sender Number","প্রেরকের নম্বর"],["Account Password","অ্যাকাউন্ট পাসওয়ার্ড"],["account password","অ্যাকাউন্ট পাসওয়ার্ড"],["FREE SPINS","ফ্রি স্পিন"],["BUY BONUS","বোনাস কিনুন"],["WILD LOCK","ওয়াইল্ড লক"],["House edge","হাউস এজ"],["house edge","হাউস এজ"],["expected value","প্রত্যাশিত মান"],["aggregate","মোট"],["username","ব্যবহারকারীর নাম"],["Username","ব্যবহারকারীর নাম"],["password","পাসওয়ার্ড"],["Password","পাসওয়ার্ড"],["Amount","পরিমাণ"],["amount","পরিমাণ"],["Submit","জমা দিন"],["submit","জমা দিন"],["verify","যাচাই"],["Verify","যাচাই"],["verified","যাচাই করা"],["verification","যাচাই"],["approve","অনুমোদন"],["Approve","অনুমোদন"],["approved","অনুমোদিত"],["APPROVED","অনুমোদিত"],["reject","বাতিল"],["rejected","বাতিল"],["status","অবস্থা"],["Status","অবস্থা"],["PENDING","অপেক্ষমাণ"],["pending","অপেক্ষমাণ"],["wallet","ওয়ালেট"],["Wallet","ওয়ালেট"],["lobby","লবি"],["Lobby","লবি"],["playable","খেলা যাচ্ছে"],["deposit","ডিপোজিট"],["Deposit","ডিপোজিট"],["withdraw","উত্তোলন"],["Withdraw","উত্তোলন"],["account","অ্যাকাউন্ট"],["Account","অ্যাকাউন্ট"],["agent","এজেন্ট"],["Agent","এজেন্ট"],["admin","অ্যাডমিন"],["Admin","অ্যাডমিন"],["user","ব্যবহারকারী"],["User","ব্যবহারকারী"],["balance","ব্যালেন্স"],["Balance","ব্যালেন্স"],["bet","বাজি"],["Bet","বাজি"],["BET","বাজি"],["stake","বাজি"],["profit","লাভ"],["round","রাউন্ড"],["Round","রাউন্ড"],["player","খেলোয়াড়"],["Player","খেলোয়াড়"],["players","খেলোয়াড়"],["crash","ক্র্যাশ"],["Crash","ক্র্যাশ"],["launch","চালু"],["Launch","চালু"],["LAUNCH","চালু"],["shoot","গুলি"],["tap","ট্যাপ"],["Tap","ট্যাপ"],["click","চাপুন"],["Click","চাপুন"],["symbol","চিহ্ন"],["multiplier","গুণক"],["orb","গোলক"],["segment","অংশ"],["dealer","ডিলার"],["Dealer","ডিলার"],["card","তাস"],["cards","তাস"],["Card","তাস"],["fold","ছেড়ে দিন"],["Fold","ছেড়ে দিন"],["match","মিল"],["matched","মিলেছে"],["tie","ড্র"],["Tie","ড্র"],["pair","জোড়া"],["Pair","জোড়া"],["Email","ইমেইল"],["email","ইমেইল"],["SMS","এসএমএস"],["OTP","ওটিপি"],["code","কোড"],["Code","কোড"],["login","লগইন"],["Login","লগইন"],["scan","স্ক্যান"],["payment","পেমেন্ট"],["Payment","পেমেন্ট"],["method","মাধ্যম"],["Method","মাধ্যম"],["number","নম্বর"],["Number","নম্বর"],["Bank","ব্যাংক"],["bank","ব্যাংক"],["app","অ্যাপ"],["App","অ্যাপ"],["MFS","এমএফএস"],["PSP","পিএসপি"],["USDT","ইউএসডিটি"],["Crypto","ক্রিপ্টো"],["RTP","আরটিপি"],["API","এপিআই"],["ID","আইডি"],["QR","কিউআর"],["WILD","ওয়াইল্ড"],["SCATTER","স্ক্যাটার"],["auto","নিজে থেকে"],["Auto","নিজে থেকে"],["manual","হাতে"],["hold","আটকানো"],["Hold","আটকানো"],["HOLD","আটকানো"],["cancel","বাতিল"],["Cancel","বাতিল"],["refresh","আবার লোড"],["block","ব্লক"],["Block","ব্লক"],["remove","সরান"],["permission","অনুমতি"],["promo","প্রোমো"],["Promo","প্রোমো"],["commission","কমিশন"],["Commission","কমিশন"],["ledger","লেজার"],["Ledger","লেজার"],["history","হিস্ট্রি"],["History","হিস্ট্রি"],["profile","প্রোফাইল"],["Profile","প্রোফাইল"],["record","রেকর্ড"],["Record","রেকর্ড"],["request","রিকোয়েস্ট"],["Request","রিকোয়েস্ট"],["requests","রিকোয়েস্ট"],["game","গেম"],["Game","গেম"],["games","গেম"],["Games","গেম"],["slot","স্লট"],["slots","স্লট"],["live","লাইভ"],["Live","লাইভ"],["fishing","ফিশিং"],["Fishing","ফিশিং"],["total","মোট"],["Total","মোট"],["final","শেষ"],["FINAL","শেষ"],["start","শুরু"],["active","সক্রিয়"],["Active","সক্রিয়"],["random","এলোমেলো"],["independent","স্বাধীন"],["rigging","কারসাজি"],["bait","ফাঁদ"],["cap","সীমা"],["margin","মার্জিন"],["edge","এজ"],["volume","পরিমাণ"],["wagered","বাজি ধরা"],["paid out","পরিশোধ"],["top-up","টপ-আপ"],["top up","টপ-আপ"],["Resume","আবার চালান"],["resume","আবার চালান"],["paused","থেমেছে"],["Paused","থেমেছে"],["Running","চলছে"],["running","চলছে"],["Reset","মুছুন"],["reset","মুছুন"],["Run","চালান"],["settings","সেটিং"],["Settings","সেটিং"],["screen","পর্দা"],["key","কী"],["secret","গোপন"],["sender","প্রেরক"],["Sender","প্রেরক"],["contact","যোগাযোগ"],["Contact","যোগাযোগ"],["setup","চালু"],["unique","অনন্য"],["Unique","অনন্য"],["routing","রাউটিং"],["branch","শাখা"],["Branch","শাখা"],["holder","ধারী"],["name","নাম"],["Name","নাম"],["confirm","নিশ্চিত"],["Confirm","নিশ্চিত"],["option","মাধ্যম"],["Option","মাধ্যম"],["selected","বেছে নেওয়া"],["default","ডিফল্ট"],["correct","সঠিক"],["valid","সঠিক"],["enter","দিন"],["Enter","দিন"],["please","অনুগ্রহ করে"],["again","আবার"],["try","চেষ্টা"],["win","জয়"],["Win","জয়"],["won","জিতেছে"],["lost","হারলেন"],["loss","লস"],["returned","ফেরত"],["return","ফেরত"],["chance","সম্ভাবনা"],["free","ফ্রি"],["Free","ফ্রি"],["bonus","বোনাস"],["Bonus","বোনাস"],["New","নতুন"],["new","নতুন"],["vs","বনাম"],["Face","মুখ"],["Natural","স্বাভাবিক"],["draws","নে"],["Temple","মন্দির"],["Which side","কোন পাশে"],["rank","মান"],["first","আগে"],["catch","ধরুন"],["Caught","ধরেছেন"],["escaped","পালিয়ে গেছে"],["small","ছোট"],["big","বড়"],["Big","বড়"],["Small","ছোট"],["hard","কঠিন"],["easy","সহজ"],["pay","পেমেন্ট"],["payout","পরিশোধ"],["wheel","চাকা"],["Wheel","চাকা"],["spins","ঘোরে"],["stops","থামে"],["triple","তিন একই"],["beats","হারায়"],["both","দুটোই"],["view","দেখুন"],["hidden","লুকানো"],["revealing","খুলছে"],["dealt","শেষ"],["golden","সোনালী"],["Golden","সোনালী"],["turn","হয়ে যায়"],["combo","কম্বো"],["anywhere","যেকোনো জায়গায়"],["drop in","পড়ে"],["growing","বাড়তে থাকে"],["global","সার্বিক"],["land","আসতে পারে"],["scratch","ঘষুন"],["Scratch","ঘষুন"],["revealed","খুললে"],["auto-reveals","নিজে খুলে যায়"],["buy","কিনুন"],["Buy","কিনুন"],["simulation","সিমুলেশন"],["Simulation","সিমুলেশন"],["honest","সৎ"],["guarantee","গ্যারান্টি"],["short","ছোট"],["session","সময়"],["long-term","দীর্ঘমেয়াদি"],["expected","প্রত্যাশিত"],["actual","প্রকৃত"],["check","দেখুন"],["math","হিসাব"],["per","প্রতি"],["average","গড়ে"],["stays with","কাছে থাকে"],["identity","পরিচয়"],["outcome","ফলাফল"],["outcomes","ফলাফল"],["change","বদলায়"],["based on","দেখে"],["clear","পরিষ্কার"],["picture","ছবি"],["remaining","বাকি"],["continue","চালিয়ে যান"],["options","সেটিং"],["press","চাপুন"],["Press","চাপুন"],["set","দিন"],["Set","দিন"],["type","ধরন"],["fixed","নির্দিষ্ট"],["everyone","সবাই"],["same","একই"],["different","আলাদা"],["results","ফলাফল"],["purely","পুরোপুরি"],["never","কখনো"],["based","ভিত্তিতে"],["token","টোকেন"],["current","বর্তমান"],["unique transaction_uuid","অনন্য লেনদেন আইডি"],["debit","কাটা"],["credit","যোগ"],["failed","ব্যর্থ"],["disconnected","বিচ্ছিন্ন"],["reference","সূত্র"],["verification","যাচাই"],["show","দেখাবেন"],["next time","পরের বার"],["Don't","না"],["don't","না"],["e.g.","যেমন"],["Not set","সেট নেই"],["Active","সক্রিয়"],["DEAL","বাজি বসান"],["SEE","দেখুন"],["PLAY","খেলুন"],["WINNER","বিজয়ী"],["WIN","জয়"],["BALANCE","ব্যালেন্স"],["LIVE BETTING","লাইভ বাজি"],["Bet ৳","বাজি ৳"]];
function pureBn(t){
  var out=String(t), saved=[];
  PROTECT.forEach(function(w,i){ out=out.split(w).join("\u0001"+i+"\u0001"); });
  PURIFY.slice().sort(function(a,b){return b[0].length-a[0].length}).forEach(function(p){
    out=out.replace(new RegExp("(?<![A-Za-z])"+p[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![A-Za-z])","g"),p[1]);
  });
  saved=out; PROTECT.forEach(function(w,i){ saved=saved.split("\u0001"+i+"\u0001").join(w); });
  return saved;
}
var bnPairs=[];
PAIRS.forEach(function(p){ bnPairs.push([p[1],p[0]]); var pb=pureBn(p[1]); if(pb!==p[1]) bnPairs.push([pb,p[0]]); });
bnPairs.sort(function(a,b){return b[0].length-a[0].length});

/* Mixed source strings -> pure EN (EN mode); BN mode uses pureBn(). */
var ALIASES=[["এটা Bangla QR — সব Bank ও MFS app থেকে scan করে payment করা যাবে।","This is Bangla QR — you can scan and pay from any bank or MFS app."],
["Amount hold করা হয়েছে, status PENDING — approve হলে এই account-এ টাকা পাঠানো হবে।","The amount is held, status PENDING — once approved, money is sent to this account."],
["OTP code মেলেনি — আবার দেখুন","OTP code did not match — check again"],
["এই Transaction ID আগেই পাঠানো হয়েছে","This Transaction ID was already submitted"],
["সম্পূর্ণ Wallet Ledger দেখুন","View full Wallet Ledger"],
["Agent balance যথেষ্ট নয়","Agent balance is not enough"],
["Agent পাওয়া যায়নি — Admin থেকে agent তৈরি করুন","Agent not found — create an agent from Admin"],
["Master Agent পাওয়া যায়নি","Master Agent not found"],["User পাওয়া যায়নি","User not found"],
["Real user পাওয়া যায়নি — refresh করুন","Real user not found — refresh"],
["Username আগেই আছে","Username already exists"],["Username বা password মেলেনি","Username or password did not match"],
["সঠিক username দিন","Enter a correct username"],["সঠিক email দিন","Enter a correct email"],
["Password কমপক্ষে ৬ অক্ষর","Password must be at least 6 characters"],
["Promo code পাওয়া যায়নি","Promo code not found"],["Transaction ID ঠিকমতো দিন","Enter the Transaction ID correctly"],
["Sender Number ঠিকমতো দিন","Enter the Sender Number correctly"],
["Bank holder, account, bank, branch ও 9-digit routing ঠিকমতো দিন","Give bank holder, account, bank, branch and 9-digit routing correctly"],
["Withdraw account তথ্য ঠিকমতো দিন","Give the withdraw account details correctly"],
["Email OTP দিয়ে অ্যাকাউন্ট খুলুন","Open an account with Email OTP"],
["Email service এখনো setup হয়নি — Contact:","Email service is not set up yet — Contact:"],
["Email পাঠানো যায়নি — আবার চেষ্টা করুন","Email could not be sent — try again"],
["OTP-র মেয়াদ শেষ — নতুন code পাঠান","OTP expired — send a new code"],
["এই email আগেই ব্যবহার হয়েছে","This email is already used"],
["এই account-এ permission নেই","This account has no permission"],
["সঠিক Unique ID দিন (NG-000123)","Enter a correct Unique ID (NG-000123)"],
["Sub-agent ও amount বেছে নিন","Choose a sub-agent and amount"],
["Bet বসিয়ে DEAL চাপুন","Place your bet and press DEAL"],["মাছে tap = 1 shot = আপনার bet","Tap a fish = 1 shot = your bet"],
["Bet দিয়ে LAUNCH চাপুন","Place your bet and press LAUNCH"],
["Withdraw রিকোয়েস্ট পাঠানো হয়েছে!","Withdraw request sent!"],
["ভেরিফাই করে আমরা জানাবো — verify সম্পন্ন হলে আপনার ব্যালেন্সে টাকা যোগ হবে। ততক্ষণ রিকোয়েস্ট PENDING থাকবে।","We will verify and let you know — once verification is complete, money is added to your balance. Until then the request stays PENDING."],
["TallyPay থেকে payment confirmation SMS পেলেই auto verify হবে। SMS match না হলে রিকোয়েস্ট PENDING থাকবে এবং manual verify করা হবে।","When the payment confirmation SMS arrives from TallyPay it will auto verify. If the SMS does not match, the request stays PENDING and will be verified manually."],
["Method বেছে সঠিক account তথ্য দিন, তারপর account password দিয়ে confirm করুন। রিকোয়েস্ট পাঠালেই amount hold হয়ে যাবে — approve হলে ওই account-এ টাকা পাঠানো হবে, reject হলে ব্যালেন্সে ফেরত আসবে।","Choose the method, give the correct account details, then confirm with your account password. The amount is held as soon as you send the request — once approved, money is sent to that account; if rejected, it returns to your balance."],
["MFS, PSP, Crypto (USDT) অথবা Bank — যেকোনো মাধ্যমে উত্তোলন করুন।","Withdraw through MFS, PSP, Crypto (USDT) or Bank — any method."],
["শুধু Bangla QR দিয়ে ডিপোজিট করুন।","Only deposit with Bangla QR."],
["Bangla QR দিয়ে পেমেন্ট করুন","Pay with Bangla QR"],["পেমেন্টের পর এই তথ্যগুলো দিন","Give these details after payment"],
["আপনার সব উত্তোলন রিকোয়েস্ট এখানে status সহ থাকবে।","All your withdrawal requests stay here with their status."],
["এখনো কোনো ডিপোজিট রিকোয়েস্ট নেই — Bangla QR-এ পেমেন্ট করে Amount, Transaction ID ও Sender Number Submit করুন, verify হলে এখানে APPROVED দেখাবে।","No deposit request yet — pay on Bangla QR and submit Amount, Transaction ID and Sender Number; once verified it will show APPROVED here."],
["Email যোগ করা নেই","Email not added"],["Email Verify করুন","Verify Email"],["Password Reset করুন","Reset Password"],
["Verify করে অ্যাকাউন্ট খুলুন","Verify and open account"],["Email-এ OTP পাঠান","Send OTP to Email"],
["OTP পাঠিয়ে Create Account","Send OTP and Create Account"],["Reset Code পাঠান","Send Reset Code"],
["লগইন করে গেম খেলুন — ওয়ালেট, ডিপোজিট ও উত্তোলন এখানেই।","Log in and play — wallet, deposit and withdrawal are right here."],
["গেম Wallet Ledger","Game Wallet Ledger"],["Withdrawal Record — আমার উত্তোলনের রেকর্ড","Withdrawal Record — my withdrawal history"],
["আমার হিস্ট্রি (ডিপোজিট / উত্তোলন / ট্রান্সফার)","My History (Deposit / Withdrawal / Transfer)"],
["উত্তোলন রিকোয়েস্ট cancel — hold করা amount ব্যালেন্সে ফেরত","Withdrawal request cancelled — held amount returned to balance"]];
ALIASES.forEach(function(a){ bnPairs.push(a); });
bnPairs.sort(function(a,b){return b[0].length-a[0].length});
var enPairs=PAIRS.filter(function(p){return !BN_RE.test(p[0])})
  .sort(function(a,b){return b[0].length-a[0].length})
  .map(function(p){return [new RegExp("(?<![A-Za-z])"+p[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![A-Za-z])","g"),pureBn(p[1])]});
function bnDigits(t){return t.replace(/[\u09E6-\u09EF]/g,function(d){return "০১২৩৪৫৬৭৮৯".indexOf(d)})}
function toEn(t){
  var out=t;
  for(var i=0;i<bnPairs.length;i++){ if(out.indexOf(bnPairs[i][0])!==-1) out=out.split(bnPairs[i][0]).join(bnPairs[i][1]); }
  return bnDigits(out).replace(/।/g,".");
}
function toBn(t){
  var out=t;
  for(var i=0;i<enPairs.length;i++){ out=out.replace(enPairs[i][0],enPairs[i][1]); }
  return out;
}
var lang="en";
var store=new WeakMap();
function pairFor(text){
  if(BN_RE.test(text)) return {bn:pureBn(text),en:toEn(text)};
  return {en:text,bn:toBn(text)};
}
function skipNode(node){
  var el=node.nodeType===1?node:node.parentElement;
  if(!el) return true;
  if(el.closest("script,style,.lang-toggle,.prov-badge,.no-i18n")) return true;
  return false;
}
function applyText(node){
  if(skipNode(node)) return;
  var cur=node.nodeValue;
  if(!cur || !cur.trim()) return;
  var rec=store.get(node);
  if(!rec || (cur!==rec.en && cur!==rec.bn)){ rec=pairFor(cur); store.set(node,rec); }
  var want=rec[lang];
  if(want!=null && cur!==want) node.nodeValue=want;
}
var ATTRS=["placeholder","title","aria-label"];
function applyAttrs(el){
  if(skipNode(el)) return;
  ATTRS.forEach(function(a){
    var cur=el.getAttribute(a); if(!cur) return;
    var key=el; var rec=store.get(key);
    if(!rec || typeof rec!=="object" || !rec.__attrs){ rec={__attrs:{}}; store.set(key,rec); }
    var r=rec.__attrs[a];
    if(!r || (cur!==r.en && cur!==r.bn)){ r=pairFor(cur); rec.__attrs[a]=r; }
    if(r[lang] && cur!==r[lang]) el.setAttribute(a,r[lang]);
  });
}
function walk(root){
  if(!root) return;
  if(root.nodeType===3){ applyText(root); return; }
  if(root.nodeType!==1) return;
  if(root.hasAttribute && ATTRS.some(function(a){return root.hasAttribute(a)})) applyAttrs(root);
  var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  var nodes=[]; while(tw.nextNode()) nodes.push(tw.currentNode);
  nodes.forEach(applyText);
  root.querySelectorAll("[placeholder],[title],[aria-label]").forEach(applyAttrs);
}
function syncToggles(){
  document.querySelectorAll(".lang-en-btn").forEach(function(b){b.classList.toggle("on",lang==="en")});
  document.querySelectorAll(".lang-bn-btn").forEach(function(b){b.classList.toggle("on",lang==="bn")});
  document.documentElement.lang=lang;
}
function setLang2(l){
  lang=l; syncToggles(); walk(document.body);
}
document.addEventListener("click",function(e){
  var b=e.target.closest?e.target.closest(".lang-en-btn,.lang-bn-btn"):null;
  if(!b) return;
  var l=b.classList.contains("lang-en-btn")?"en":"bn";
  /* main toggle buttons are wired to setLang in the earlier script;
     the login-card copies need it called here */
  if(b.id!=="langEn" && b.id!=="langBn"){
    var main=document.getElementById(l==="en"?"langEn":"langBn");
    if(main) main.click();
  }
  setLang2(l);
});
var mo=new MutationObserver(function(muts){
  muts.forEach(function(m){
    if(m.type==="characterData") applyText(m.target);
    else if(m.type==="attributes") applyAttrs(m.target);
    else m.addedNodes.forEach(function(n){ walk(n); });
  });
});
mo.observe(document.body,{childList:true,subtree:true,characterData:true,
  attributes:true,attributeFilter:ATTRS});
if(!document.querySelector(".lang-toggle")){
  var tg=document.createElement("div");
  tg.innerHTML='<span class="lang-toggle" role="group" aria-label="Language" style="position:fixed;top:10px;right:10px;z-index:9999;display:inline-flex;gap:4px;background:rgba(4,16,46,.92);border:1px solid rgba(255,217,0,.55);border-radius:999px;padding:4px"><button type="button" class="lang-en-btn on" style="border:0;border-radius:999px;padding:6px 12px;font-weight:800;cursor:pointer">EN</button><button type="button" class="lang-bn-btn" style="border:0;border-radius:999px;padding:6px 12px;font-weight:800;cursor:pointer">বাংলা</button></span>';
  var langTg=tg.firstChild, langSlot=document.querySelector(".lang-slot");
  /* Header slot inside the app; float only on the login screen so it never overlaps app content */
  function placeLang(){
    var app=document.getElementById("appView");
    var inApp=!langSlot || (app && !app.classList.contains("hidden"));
    if(inApp && langSlot){ if(langTg.parentNode!==langSlot) langSlot.appendChild(langTg); }
    else if(langTg.parentNode!==document.body){ document.body.appendChild(langTg); }
  }
  placeLang();
  var appEl=document.getElementById("appView");
  if(appEl && window.MutationObserver) new MutationObserver(placeLang).observe(appEl,{attributes:true,attributeFilter:["class"]});
}
window.__setLang=setLang2;
setLang2(localStorage.getItem("ng_lang")||"en"); /* English by default */
})();
