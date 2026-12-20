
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
var BN_RE=/[\u0980-\u09FF]/;
var bnPairs=PAIRS.slice().sort(function(a,b){return b[1].length-a[1].length});
var enPairs=PAIRS.filter(function(p){return !BN_RE.test(p[0])})
  .sort(function(a,b){return b[0].length-a[0].length})
  .map(function(p){return [new RegExp("\\b"+p[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","g"),p[1]]});
function bnDigits(t){return t.replace(/[\u09E6-\u09EF]/g,function(d){return "০১২৩৪৫৬৭৮৯".indexOf(d)})}
function toEn(t){
  var out=t;
  for(var i=0;i<bnPairs.length;i++){ if(out.indexOf(bnPairs[i][1])!==-1) out=out.split(bnPairs[i][1]).join(bnPairs[i][0]); }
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
  if(BN_RE.test(text)) return {bn:text,en:toEn(text)};
  return {en:text,bn:toBn(text)};
}
function skipNode(node){
  var el=node.nodeType===1?node:node.parentElement;
  if(!el) return true;
  if(el.closest("script,style,.lang-toggle,.prov-badge,.no-i18n")) return true;
  if(node.nodeType===3 && el.hasAttribute && el.hasAttribute("data-bn")) return true;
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
window.__setLang=setLang2;
setLang2("en"); /* English by default */
})();
