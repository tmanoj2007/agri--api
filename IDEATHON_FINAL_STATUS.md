# AgriPrice AI ideathon readiness status

## Summary

The existing React and Vite application is ready for a local ideathon demonstration of its current prototype behavior. It has a working landing-page action, searchable crop and district selection, configured market states, historical DEMO charts, honest unavailable-data results, and a user-entered net return calculation.

This is **not** a live price application and does **not** generate an AI forecast. DEMO figures are synthetic, and VERIFIED market entries currently describe market listings only; they do not have verified price history.

## Working features

- Landing page loads and its primary **Check Crop Price Forecast** action opens the forecast screen.
- Searchable crop selection supports 11 catalogue crops: Tomato, Chilli, Paddy, Maize, Cotton, Turmeric, Onion, Groundnut, Mango, Banana, and Red Gram.
- Country and state are fixed to India and Andhra Pradesh. The district catalogue contains 28 entries.
- District selection resets and reloads the market field. Districts without configured markets keep the field visible, disabled, and accompanied by an unavailable message.
- Anakapalli's existing DEMO option remains available and maps to the correct district and market ID.
- Forecast form validation, loading feedback, result display, and explicit unavailable-data messaging work.
- Tomato, Chilli, and Paddy each retrieve four historical DEMO records for Anakapalli. Each chart plots four dates.
- Market comparison explains that one configured market is insufficient for a side-by-side comparison. Its costs form can still calculate an illustrative return for the single matching DEMO record.
- Kilograms are converted to quintals at 100 kg per quintal in the net return calculation. Only costs entered by the user are subtracted.
- Guntur and Podalakur market listings return an unavailable price-history message rather than a fabricated result.
- Landing-page navigation, the back action, and the primary forecast flow were exercised in the browser.

## Bugs and presentation issues addressed

- Removed unsupported live-AI, nearby-market-distance, and multilingual-support implications from the landing-page copy.
- Replaced the non-translating language selector with an **English demo** label.
- Removed placeholder Privacy and Terms links that pointed to missing page anchors; the footer now says those pages are not yet available.
- Updated landing-page feature descriptions and FAQs to reflect the actual market coverage, static data, and forecast limitations.
- Confirmed that changing districts clears the prior market and that missing markets and missing price records are reported explicitly.

No historical data was added or altered during this readiness pass. The 12 synthetic DEMO records were preserved.

## Crop, district, and market coverage

| Coverage | Status |
|---|---|
| Crops in searchable catalogue | 11 |
| Crops with matching DEMO history | Tomato, Chilli, Paddy |
| History per DEMO crop | 4 synthetic records |
| Andhra Pradesh districts | 28 |
| DEMO markets | 1 synthetic Anakapalli test option; not a real mandi |
| VERIFIED market listings | 35 source-backed names and district assignments |
| VERIFIED historical price records | None |
| Districts with at least one configured listing | 18 |
| Districts without a configured listing | 10 |
| Live AGMARKNET or e-NAM feed | Not connected |
| AI forecast model | Not implemented |
| Language interface | English only |

VERIFIED means a market name and district assignment are supported by an official public source. It does not imply a verified price feed, historical record, live connection, or complete coverage of all markets in that district.

### District-wise configured listings

| Andhra Pradesh district | VERIFIED listings | DEMO listings |
|---|---|---|
| Alluri Sitharama Raju | None found in the cited market-name sources | None |
| Anakapalli | Anakapalli | Anakapalli DEMO test option (not a real mandi) |
| Ananthapuramu | Ananthapuramu; Kalyandurg; Rayadurg APMC | None |
| Annamayya | Gurramkonda; Kalikiri; Madanapalle | None |
| Bapatla | Parchur APMC; Vemuru Bhattiprolu | None |
| Chittoor | Palamaner; Punganur | None |
| Dr. B.R. Ambedkar Konaseema | Ravulapalem APMC | None |
| East Godavari | Gopalapuram | None |
| Eluru | Denduluru; Eluru | None |
| Guntur | Guntur Market Yard; Duggirala; Tadikonda APMC; Tenali | None |
| Kakinada | None found in the cited market-name sources | None |
| Krishna | None found in the cited market-name sources | None |
| Kurnool | Adoni; Kurnool; Pattikonda; Yemmiganur | None |
| Markapuram | None found in the cited market-name sources | None |
| Nandyal | None found in the cited market-name sources | None |
| NTR | Jaggayyapet APMC | None |
| Palnadu | Chilakaluripet APMC; Piduguralla; Sattenapalle APMC | None |
| Parvathipuram Manyam | None found in the cited market-name sources | None |
| Polavaram | None found in the cited market-name sources | None |
| Prakasam | None found in the cited market-name sources | None |
| Sri Potti Sriramulu Nellore | Podalakur Sub-Market Yard (Sarvepalli AMC); Rapur | None |
| Sri Sathya Sai | Hindupur | None |
| Srikakulam | Ichapuram APMC | None |
| Tirupati | Mango Market Yard | None |
| Visakhapatnam | None found in the cited market-name sources | None |
| Vizianagaram | Bobbili APMC; Vizianagaram APMC | None |
| West Godavari | None found in the cited market-name sources | None |
| YSR Kadapa | Kadapa | None |

The additional name-to-district mappings are transcribed from the Government of India Lok Sabha Unstarred Question No. 1554, Annexure-I, which lists APMC mandis integrated with e-NAM as of 30 November 2025: [official answer PDF](https://sansad.in/getFile/loksabhaquestions/annex/186/AU1554_MWHaXT.pdf?source=pqals). This is a list of e-NAM integrated mandis, not a complete agricultural-market directory. Districts with no entry above are pending verification, not districts known to have no markets. The annexure spells Annamayya as “Annamaya”; these three entries are retained under the catalogue's Annamayya district with that source spelling noted.

Guntur Market Yard, Podalakur Sub-Market Yard, and Tirupati's Mango Market Yard retain individual district-government source references. The Tirupati page lists Mango Market Yard as the district marketing office address on Tiruchanur Road, Tirupati. The e-NAM annexure also has a “Guntur” row; it was not added as a second dropdown option because its identity relative to Guntur Market Yard was not independently reconciled.

## Validation results

- `npm test` — **passed, 8 tests**
- `npm run lint` — **passed**
- `npm run build` — **passed**
- Browser journey — **passed** for the landing CTA, Tomato/Chilli/Paddy DEMO history, chart points, Anakapalli market selection, a 6 kg net return calculation, Krishna unavailable-market state, and Guntur verified-listing/no-price state.
- Browser console — **no errors observed during the exercised journey**.
- Responsive CSS inspection — the forecast layout switches to one column and stacks district/location fields below 768 px. The integrated browser runner stayed at a 1561 px viewport when asked to set 390 px, so a true 390 px browser emulation could not be confirmed here. The responsive rules are present, but do a quick device-width check before presenting on a phone.

## Remaining limitations

- All 12 historical values are synthetic DEMO records for one test option. Do not describe them as actual prices or verified government data.
- The source review did not find an explicit public official market-name-to-district mapping for Alluri Sitharama Raju, Kakinada, Krishna, Markapuram, Nandyal, Parvathipuram Manyam, Polavaram, Prakasam, Visakhapatnam, or West Godavari. These 10 districts have no configured listing and remain pending verification; this is not evidence that they have no markets.
- All 35 VERIFIED listings have no price history. Present them as sourced listings only.
- No matching two-market dataset exists, so the app cannot rank mandi alternatives. The comparison screen states this.
- No live-data integration, AI prediction model, accuracy measure, user account, saved preferences, or Telugu/Hindi translations are implemented.
- The landing-page illustrative preview is independent of the selected location; its warning is visible. Do not present its sample figures as real values.
- Privacy and Terms pages are not available in this prototype.

## Live demo checklist

1. In the project folder run `npm run dev` and open the local Vite URL printed in the terminal.
2. Click **Check Crop Price Forecast**.
3. Select **Chilli**, **Anakapalli**, and **DEMO test option for Anakapalli (not a real mandi)**.
4. Enter **6 kg**, then select **Get Price Forecast**.
5. Point out the DEMO warning and four-point history chart. State that the records are synthetic and no AI prediction is generated.
6. In **Compare Mandis**, point out that only one market has matching records. Enter sample costs only if demonstrating the calculation, and call them presentation inputs.
7. Select **Krishna** to show the clear no-configured-market state.
8. Optionally select **Guntur** and **Guntur Market Yard** to show that a source-backed listing without price records does not create a price result.
9. Return to the landing page with **Back to AgriPrice AI**.
10. Keep the browser at laptop width where possible. If using a phone, confirm the forecast form and details stack vertically and remain readable before the presentation.

See [IDEATHON_DEMO_GUIDE.md](./IDEATHON_DEMO_GUIDE.md) for the full walkthrough and three-minute script.
