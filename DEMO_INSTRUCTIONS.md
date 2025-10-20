# How to Record a Demo GIF/Video

This guide provides a script and step-by-step instructions for recording a compelling demo of the Real-Time Push-up Counter application.

## Recommended Tools

*   **Screen Recorder:**
    *   **macOS:** QuickTime Player (built-in) or Kap (free, open-source)
    *   **Windows:** Xbox Game Bar (built-in) or ShareX (free, open-source)
    *   **Linux:** OBS Studio (free, open-source)
*   **GIF Converter:**
    *   **FFmpeg (command-line):** A powerful tool for converting videos to high-quality GIFs.
    *   **Ezgif.com (online):** A simple and effective online tool for video-to-GIF conversion.

## Recording Script

This script covers the main features of the application in a logical flow.

1.  **Start on the landing page.** Briefly show the welcome message.
2.  **Navigate to the Signup page.**
3.  **Create a new account.**
4.  **(Optional) Show the email confirmation message.**
5.  **Log in with the new account.** You will be redirected to the main app page.
6.  **Start a push-up session.** Click the "Start Session" button.
7.  **Perform 5-10 push-ups.** Make sure your form is good and that the camera can clearly see your elbows.
8.  **Show the rep count and state change.** The UI should update in real-time.
9.  **Stop the session.** Click the "Stop Session" button.
10. **Navigate to the dashboard.**
11. **Show the newly recorded session** in the session list.
12. **Click on the "Details" for the new session.**
13. **Show the session detail page,** including the rep chart and event log.
14. **Go back to the dashboard and delete the session.** Show the confirmation prompt.
15. **Log out of the application.**

## Recording Tips

*   **Resolution:** Aim for a resolution of at least 1280x720.
*   **Camera Framing:** Position yourself so that your entire upper body is visible in the camera feed. Good lighting is also important.
*   **Pacing:** Move through the steps at a moderate pace. Don't rush, but also avoid long pauses.
*   **Keep it Short:** A good demo should be between 30 and 60 seconds.

## Converting to GIF with FFmpeg (Optional)

Once you have your screen recording (e.g., `demo.mp4`), you can use FFmpeg to create a high-quality GIF.

1.  **Install FFmpeg** on your system.
2.  **Run the following command in your terminal:**

    ```bash
    ffmpeg -i demo.mp4 -vf "fps=10,scale=1280:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" -loop 0 demo.gif
    ```

    This command will create a 10fps GIF with a width of 1280px, optimized for quality and file size.
