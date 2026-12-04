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

1. Start on the landing page. Explain that this is a local Andhra Pradesh market information prototype, not a live forecasting service.
2. Select **Check Crop Price Forecast**.
3. Use the searchable fields to choose a crop, district, and market. The supported demonstration paths include:
   - Tomato → Anakapalli → **Anakapalli · VERIFIED market listing**
   - Chilli → Anakapalli → **DEMO test option for Anakapalli (not a real mandi)**. This keeps the original Chilli sample history.
   - Paddy → Ananthapuramu → **Ananthapuramu · VERIFIED market listing**
   - Tomato → Annamayya → **Gurramkonda · VERIFIED market listing**
4. Enter **6** and keep the unit as **Kilograms (kg)**.
5. Select **Get Price Forecast**. Confirm that the result repeats the selected crop, district, market, and quantity.
6. Point out the status distinction. A VERIFIED label identifies a sourced market listing only. The sample price data is explicitly DEMO and is not actual market data.
7. Review the four point sample chart, dates, source, latest and previous sample prices, recent change, and the DEMO estimated price. The demo estimate is calculated as the latest sample modal price plus its change from the previous sample. Estimated selling value multiplies this price by quantity, converting kilograms at 100 kg per quintal. No AI model is called.
8. Scroll to **Compare Mandis**. Districts with multiple configured market listings show their synthetic sample prices for the same date, price difference versus the selected market, and source/status. A district with only one option explains that a side by side comparison needs more than one market.
9. Enter transportation, loading, unloading, and commission costs for each comparison card. The app shows gross revenue and subtracts only the costs entered to calculate net return. These costs are demo inputs, not assumed local costs.
10. Change the crop to another catalogue crop such as **Maize** and repeat the submission. All 11 catalogue crops have separate sample records.
11. Change the district to **Krishna**. Select its **DEMO sample for Krishna (not a real mandi)** option. Explain that no sourced real market listing is available for this district; the demo option exists only for interface testing.
12. Return to the landing page with **Back to AgriPrice AI**.

## Tested combinations and demo coverage

- Tomato + Anakapalli + VERIFIED Anakapalli listing
- Chilli + Anakapalli + original DEMO test option
- Paddy + Ananthapuramu + VERIFIED Ananthapuramu listing
- Tomato + Annamayya + Gurramkonda
- Every other configured district, market option, and catalogue crop is covered by the same four-record DEMO fixture shape.
- Comparison uses only one data status at a time. When verified prices are absent it compares DEMO records only; it never merges those records with VERIFIED prices.
- Each sample series has four dates: 1, 8, 15, and 22 October 2026.

The catalogue contains all 28 Andhra Pradesh districts, 35 source-backed VERIFIED market listings, and 11 clearly labelled DEMO-only selections. Ten districts have a DEMO-only selection rather than a sourced real market name: Alluri Sitharama Raju, Kakinada, Krishna, Markapuram, Nandyal, Parvathipuram Manyam, Polavaram, Prakasam, Visakhapatnam, and West Godavari. These synthetic options are not real mandis and do not imply that these districts lack real markets.

The additional VERIFIED name-to-district mappings come from the Government of India Lok Sabha Unstarred Question No. 1554, Annexure-I, which lists e-NAM integrated APMC mandis as of 30 November 2025: [official answer PDF](https://sansad.in/getFile/loksabhaquestions/annex/186/AU1554_MWHaXT.pdf?source=pqals). That annexure is not a complete market directory. Annamayya is spelled “Annamaya” in the source. Guntur Market Yard and Podalakur Sub-Market Yard retain individual district-government source references. Tirupati's official District Agriculture Trade and Marketing Department page gives the Mango Market Yard address in Tirupati. The annexure's separate “Guntur” row was not added as another dropdown choice because its identity relative to Guntur Market Yard was not independently reconciled.

## Data status and honest claims

- **DEMO:** The separate synthetic fixture provides four sample records for all 11 crops and all 46 configured selection options. The original 12 Anakapalli DEMO records are preserved. Synthetic values are for demonstration only; they are not actual market prices or AGMARKNET/e-NAM records.
- **VERIFIED listings:** 35 market names have source citations for their names and district assignments. Sources include the Government of India e-NAM integrated-mandi annexure and district-government pages for Guntur Market Yard, Podalakur Sub-Market Yard, and Tirupati Mango Market Yard. VERIFIED describes the market listing only.
- **DEMO-only districts:** Alluri Sitharama Raju, Kakinada, Krishna, Markapuram, Nandyal, Parvathipuram Manyam, Polavaram, Prakasam, Visakhapatnam, and West Godavari have a synthetic selector option, not a sourced real market listing. Do not claim those options are real mandis.
- **No VERIFIED prices:** No verified market-price records are connected for any crop or market. Where the selected listing has no verified prices, the app clearly falls back to separately labelled DEMO records.
- **No live feed or AI model:** The application uses local static data. It does not retrieve live prices or generate an AI prediction.
- **Illustrative landing preview:** Any sample figures on the landing page are labelled illustrative and are not linked to the selected district or configured market.
- **DEMO estimate:** The displayed estimate adds the latest sample price change to the latest sample modal price. It is a transparent arithmetic demonstration, not a trained or validated forecasting model.
- **Gross revenue and net return:** Gross revenue = sample modal price per quintal × quantity in quintals. Kilograms are divided by 100. Net return = gross revenue − transportation, loading, unloading, and commission costs entered. Unentered expenses are excluded; it is not guaranteed profit.
- **Language:** The current demo interface is English only. Telugu and Hindi translations are not available in this build.

## Three minute presentation script

**0:00–0:30 — Introduce the idea**  
“We are The Descendants, Team 4, presenting AgriPrice AI, Idea M25. The goal is to help farmers inspect crop-market information and understand what is and is not supported by data. This build is a prototype, not a live price service.”

**0:30–1:10 — Show the working sample**  
“I’ll select Chilli, Andhra Pradesh, Anakapalli, and the clearly labelled DEMO test option. I’ll enter six kilograms and request the price information. These four plotted records are synthetic test values. They are not actual market prices, and this screen does not run an AI forecast.”

**1:10–1:50 — Explain history and comparison limits**  
“The chart, sample range, and arithmetic estimate come from the same labelled fixture. The comparison section uses only configured market options and shows their sample price differences. It labels every sample as DEMO rather than presenting it as verified data.”

**1:50–2:20 — Show the calculation**  
“The demo estimate adds the latest sample price change to the latest sample price. For selling costs, I enter transportation, loading, unloading, and commission. Gross revenue is price times quantity; net return subtracts those costs. This is a sample calculation, not guaranteed profit.”

**2:20–2:45 — Show an unavailable state**  
“When I select Krishna, the only option is clearly identified as a DEMO sample, not a real mandi. For sourced listings such as Annamayya, the listing status and price data status are shown separately. The price data remains DEMO.”

**2:45–3:00 — Close**  
“Our next step is to connect reliable market-price records with clear sources and update times, and validate the experience with farmers. Until then, we keep sample data separate and avoid presenting it as live or verified.”

## Likely judge questions

### 1. Are these live mandi prices?

No. The prototype displays synthetic DEMO data for demonstration. It is not actual market data and is not from AGMARKNET or e-NAM.

### 2. Does the app currently predict prices with AI?

No. This prototype retrieves and displays configured historical records. It does not run a trained or validated forecasting model, and it makes no accuracy claim.

### 3. What does VERIFIED mean for Guntur and Podalakur?

The market name and district association have citations to official sources. The listing is identified as VERIFIED, but its displayed sample price history is still DEMO because no verified market-price records are connected.

### 4. Why are there no markets for most districts?

Districts without a sourced real market listing show a clearly marked DEMO-only selector option. It is not a real mandi. We prefer an explicit label over inventing a market name.

### 5. How is estimated net return calculated?

Gross revenue is modal price per quintal multiplied by sale quantity in quintals. Kilograms are divided by 100. Net return subtracts transportation, loading, unloading, and commission costs entered by the user. The result excludes costs not entered and is not guaranteed profit. Values based on synthetic prices are estimates for demonstration only.
