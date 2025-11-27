import { useEffect, useRef, useCallback } from "react";

interface UseNotificationsOptions {
  enabled: boolean;
}

export function useNotifications({ enabled }: UseNotificationsOptions) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isTabFocusedRef = useRef(true);
  const originalTitleRef = useRef(document.title);
  const unreadCountRef = useRef(0);

  useEffect(() => {
    const audio = new Audio();
    audio.src = "data:audio/wav;base64,UklGRl4CAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YToCAAB4eHh4d3d2dnZ2dXV0dHNzc3JycXFxcHBwb29vbm5ubW1tbGxra2tqamppaWloaGdnZ2ZmZmVlZWRkZGNjY2JiYmFhYWBgYF9fX15eXl1dXVxcXFtbW1paWllZWVhYWFdXV1ZWVlVVVVRUVFNTU1JSUlFRUVBQUE9PT05OTk1NTUxMTEtLS0pKSklJSUhISEdHR0ZGRkVFRURERENDQ0JCQkFBQUBAQD8/Pz4+Pj09PTw8PDs7Ozo6Ojk5OTg4ODc3NzY2NjU1NTQ0NDMzMzIyMjExMTAwMC8vLy4uLi0tLSwsLCsrKyoqKikpKSgoKCcnJyYmJiUlJSQkJCMjIyIiIiEhISAgIB8fHx4eHh0dHRwcHBsbGxoaGhkZGRgYGBcXFxYWFhUVFRQUFBMTExISEhERERAQEA8PDw4ODg0NDQwMDAsLCwoKCgkJCQgICAcHBwYGBgUFBQQEBAMDAwICAgEBAQAAAAEBAQICAgMDAwQEBAUFBQYGBgcHBwgICAkJCQoKCgsLCwwMDA0NDQ4ODg8PDxAQEBERERAQEQ==";
    audioRef.current = audio;

    const handleVisibilityChange = () => {
      isTabFocusedRef.current = document.visibilityState === "visible";
      if (isTabFocusedRef.current) {
        unreadCountRef.current = 0;
        document.title = originalTitleRef.current;
      }
    };

    const handleFocus = () => {
      isTabFocusedRef.current = true;
      unreadCountRef.current = 0;
      document.title = originalTitleRef.current;
    };

    const handleBlur = () => {
      isTabFocusedRef.current = false;
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("blur", handleBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("blur", handleBlur);
      document.title = originalTitleRef.current;
    };
  }, []);

  const notifyNewMessage = useCallback(() => {
    if (!enabled) return;

    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }

    if (!isTabFocusedRef.current) {
      unreadCountRef.current += 1;
      document.title = `(${unreadCountRef.current}) ${originalTitleRef.current}`;
    }
  }, [enabled]);

  return { notifyNewMessage };
}
