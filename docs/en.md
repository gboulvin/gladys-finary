# Finary

Track your Finary net worth and gains in Gladys (unofficial).

## Installation

In Gladys, open **Integrations**, then the external integrations store. Search for **Finary**, click **Install** and wait for the container to start.

## Configuration

Open the **Configuration** tab and fill in your Finary **email** and **password** (stored by Gladys, never logged). Accounts protected by two-factor authentication are not supported. Optional: the **alert threshold** (in %) and the **refresh interval** (15 minutes minimum). Click **Test the Finary connection** to check everything.

## Usage

The integration creates a **Finary portfolio** device with two values, **Net worth** and **Gain** (in euros, with history). Add it to your dashboards and scenes.

## Scenes and dashboards

- **Trigger «Net worth changed»**: fires when the net worth moves by more than the alert threshold since the last alert (filter by direction up or down; variables: direction, net worth, change amount, change percent).
- **Action «Refresh the Finary portfolio»**: reads Finary now and returns the net worth, gain amount and gain percent.
- **Widget «Finary portfolio»**: live net worth, variation and a refresh button.

## Limits

This integration is **unofficial**: it relies on the web API of finary.com, which can change without notice. It works in the cloud only and covers the total portfolio in euros.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-finary/issues).
