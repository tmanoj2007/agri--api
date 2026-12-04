# AgriPrice AI ideathon demo guide

## Team

- Team: The Descendants
- Team number: 4
- Idea number: M25
- Members: D. Jayasri and T. Manoj
- Branch: Artificial Intelligence and Data Science
- College: V.R. Siddhartha

## Start the application

1. Open a terminal in the AgriPrice AI project folder.
2. Run `npm run dev`.
3. Open the local URL printed by Vite, normally `http://localhost:5173/`.
4. Keep the terminal open while presenting. This prototype runs locally and does not need an account.

If dependencies are missing, restore the project dependencies with `npm install` before starting the application.

## Exact demo steps

1. Start on the landing page. Explain that this is an Andhra Pradesh market information prototype, not a live forecasting service.
2. Select **Check Crop Price Forecast**.
3. In the forecast screen, choose **Chilli**.
4. Search for and select **Anakapalli**.
5. Select **DEMO test option for Anakapalli (not a real mandi)**.
6. Enter **6** and keep the unit as **Kilograms (kg)**.
7. Select **Get Price Forecast**. Explain that this action retrieves synthetic historical records; it does not call an AI model.
8. Show the four point historical chart, sample modal prices, sample range, dates, and the DEMO warning. The fixture has four dates per crop from 1 October through 22 October 2026.
9. Scroll to **Compare Mandis**. Explain that only one configured market has matching DEMO records, so the app does not invent an alternative or rank markets.
10. Enter costs in the four fields (transportation, loading, unloading, and commission) to show the net return calculation. State that the entered costs are examples and the result is not a guaranteed profit.
11. Change the district to **Krishna**. Show that its market field stays visible, disabled, and reports that no configured market is available.
12. If time permits, select **Guntur** and its **VERIFIED** market listing. Submit the form and show that the app reports no verified historical price records are configured.
13. Return to the landing page with **Back to AgriPrice AI**.

To demonstrate the other working sample crops, repeat steps 3 through 8 with **Tomato** and **Paddy**. Each has four synthetic Anakapalli history records. The same selection can be made from the searchable crop and district fields.

## Known working selections

- Country: India (fixed)
- State: Andhra Pradesh (fixed)
- DEMO market: Anakapalli → **DEMO test option for Anakapalli (not a real mandi)**
- Matching DEMO history: Tomato, Chilli, and Paddy, four synthetic records each
- VERIFIED listings are available in Anakapalli, Ananthapuramu, Annamayya, Bapatla, Chittoor, Dr. B.R. Ambedkar Konaseema, East Godavari, Eluru, Guntur, Kurnool, NTR, Palnadu, Sri Potti Sriramulu Nellore, Sri Sathya Sai, Srikakulam, Tirupati, Vizianagaram, and YSR Kadapa. These listings have no configured verified price history.
- Verified historical prices: none configured
- Other crops can be selected, but no historical market records are configured for them.

The catalogue contains all 28 Andhra Pradesh districts. It has 35 source-backed VERIFIED market listings and one synthetic DEMO test option. Ten districts currently have no configured listing: Alluri Sitharama Raju, Kakinada, Krishna, Markapuram, Nandyal, Parvathipuram Manyam, Polavaram, Prakasam, Visakhapatnam, and West Godavari. These districts are pending source verification; this does not mean they have no real markets.

The additional VERIFIED name-to-district mappings come from the Government of India Lok Sabha Unstarred Question No. 1554, Annexure-I, which lists e-NAM integrated APMC mandis as of 30 November 2025: [official answer PDF](https://sansad.in/getFile/loksabhaquestions/annex/186/AU1554_MWHaXT.pdf?source=pqals). That annexure is not a complete market directory. Annamayya is spelled “Annamaya” in the source. Guntur Market Yard and Podalakur Sub-Market Yard retain individual district-government source references. Tirupati's official District Agriculture Trade and Marketing Department page gives the Mango Market Yard address in Tirupati. The annexure's separate “Guntur” row was not added as another dropdown choice because its identity relative to Guntur Market Yard was not independently reconciled.

## Data status and honest claims

- **DEMO:** The Anakapalli option and its 12 historical values are synthetic prototype data. The option is explicitly not a real mandi. These values are not actual prices and are not AGMARKNET or e-NAM records.
- **VERIFIED listings:** 35 market names have source citations for their names and district assignments. Sources include the Government of India e-NAM integrated-mandi annexure and district-government pages for Guntur Market Yard, Podalakur Sub-Market Yard, and Tirupati Mango Market Yard. This status is about the listing only.
- **Pending verification:** Alluri Sitharama Raju, Kakinada, Krishna, Markapuram, Nandyal, Parvathipuram Manyam, Polavaram, Prakasam, Visakhapatnam, and West Godavari have no configured market listing in the current sources. Do not claim these districts have no real markets.
- **No VERIFIED prices:** No verified market-price records are connected for any crop or market. A VERIFIED listing therefore returns an unavailable historical-data message.
- **No live feed or AI model:** The application uses local static data. It does not retrieve live prices or generate an AI prediction.
- **Illustrative landing preview:** Any sample figures on the landing page are labelled illustrative and are not linked to the selected district or configured market.
- **Net return:** The calculation uses the displayed modal price per quintal, converts kilograms using 100 kg per quintal, and subtracts only the costs entered by the user. It is not a profit guarantee.
- **Language:** The current demo interface is English only. Telugu and Hindi translations are not available in this build.

## Three minute presentation script

**0:00–0:30 — Introduce the idea**  
“We are The Descendants, Team 4, presenting AgriPrice AI, Idea M25. The goal is to help farmers inspect crop-market information and understand what is and is not supported by data. This build is a prototype, not a live price service.”

**0:30–1:10 — Show the working sample**  
“I’ll select Chilli, Andhra Pradesh, Anakapalli, and the clearly labelled DEMO option. I’ll enter six kilograms and request the price information. These four plotted records are synthetic test values. They are not actual market prices, and this screen does not run an AI forecast.”

**1:10–1:50 — Explain history and comparison limits**  
“The chart and sample range come from the same labelled fixture. The comparison section has only one market with matching sample records, so it tells us that at least two comparable markets are needed instead of making up a competitor.”

**1:50–2:20 — Show the calculation**  
“I can enter transportation and other selling costs. The app converts the quantity to quintals when needed, multiplies by the displayed modal price, and subtracts the costs entered here. It cannot account for expenses I have not entered, so this is not guaranteed profit.”

**2:20–2:45 — Show an unavailable state**  
“When I select Krishna, there is no configured market, so the control remains visible and the app explains the limitation. Guntur has a source-backed market listing, but no price history, so it also returns unavailable rather than showing invented prices.”

**2:45–3:00 — Close**  
“Our next step is to connect reliable market-price records with clear sources and update times, and validate the experience with farmers. Until then, we keep sample data separate and avoid presenting it as live or verified.”

## Likely judge questions

### 1. Are these live mandi prices?

No. The only history currently available is synthetic DEMO data for the Anakapalli test option. It is not actual market data and is not from AGMARKNET or e-NAM.

### 2. Does the app currently predict prices with AI?

No. This prototype retrieves and displays configured historical records. It does not run a trained or validated forecasting model, and it makes no accuracy claim.

### 3. What does VERIFIED mean for Guntur and Podalakur?

The market name and district association have citations to official district-government pages. No verified market-price records are connected for either listing, so the forecast screen reports unavailable.

### 4. Why are there no markets for most districts?

Only markets with a supportable configured listing are shown. Eleven districts currently have no configured listing and remain pending verification. We prefer an explicit unavailable state over an invented mandi name.

### 5. How is estimated net return calculated?

For the displayed record, the app multiplies modal price per quintal by sale quantity in quintals. Kilograms are divided by 100. It then subtracts the transportation, loading, unloading, and commission costs entered by the user. The result excludes costs not entered and is not a guaranteed profit.
