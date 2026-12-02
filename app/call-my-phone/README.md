# Call my phone

The page at `/call-my-phone/` embeds a public Parivox room where each visitor
starts their own audio call. With the room's **Visitors can call their phone**
setting on, the visitor presses **Call my phone**, confirms their own US or
Canadian number with a texted code, and the call rings their phone and joins
them on answer. Only the verified number can be called.

- `page.tsx` holds the copy and mounts `../components/PermanentRoomEmbed.tsx`.
- Verification, calling and limits all run in Parivox; there is no telephony
  code in this repository.

## Run it against your own room

1. In Parivox Workspace, create a room with **Access Level** set to Public and
   **Meeting Mode** set to **A room per visitor**. Turn on **Visitors can call
   their phone**. For an audio-only room, turn off Camera and Share screen.
2. Under framing, allow `http://localhost:3003` as a parent origin.
3. Your account needs either a phone line on the room with outgoing calls on,
   or Parivox calling minutes (Usage > Calling minutes).
4. From the repository root:

   ```bash
   npm ci
   # Set NEXT_PUBLIC_CALL_MY_PHONE_ROOM_SLUG in the root .env.local before starting.
   npm run dev
   ```

5. Open `http://localhost:3003/call-my-phone/`, start the call and press
   **Call my phone**.
