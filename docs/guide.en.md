# TimeCapsule · A letter that opens later

You want to record a prediction before an event without telling everyone the answer. The browser encrypts your message and records the ciphertext and opening time on the local chain. The title is public.

## Try it in a minute

1. Start the project with [the local launcher](../README.md#本地运行). The app opens in English. Use **中文** to switch to Chinese and **EN** to switch back.
2. Select **Write a letter**. Use a public title such as “Next workshop” and predict the number of attendees in the message.
3. Choose **15 seconds** and **drand timelock**. Select **Encrypt and seal**.
4. Switch to Xiaoman. You can inspect the title, countdown and ciphertext. Wait for the public beacon, then select **Decrypt and read**.
5. Open **Archive** and select the letter again. Anyone who has the ciphertext and the matching beacon can read the message after release.

## What unlocks the message?

A drand timelock uses a future round of a public network. Reading requires an internet connection, and the round can arrive a few seconds after the countdown. The author does not need to come back.

For an offline run, select **Local demo** before sealing. The local administrator has access to the key early. Use fictional messages with both modes.
