# Design Guidelines: Real-Time Chat Application

## Design Approach

**Selected Approach:** Modern messaging platform inspired by Discord, Slack, and Telegram's clarity, with emphasis on readability and real-time interaction feedback.

**Core Principles:**
- Conversational clarity: Messages must be instantly scannable
- Visual hierarchy: Clear distinction between users, timestamps, and content
- Breathing room: Generous spacing for comfortable reading
- Real-time awareness: Subtle indicators for online status and message delivery

## Typography System

**Font Stack:** Inter or DM Sans via Google Fonts

**Hierarchy:**
- Pseudo/Username: font-semibold text-sm (14px)
- Message content: font-normal text-base (16px) for excellent readability
- Timestamps: font-normal text-xs (12px) with reduced opacity
- System messages: font-medium text-sm italic
- Input placeholder: font-normal text-sm

## Layout System

**Spacing Primitives:** Tailwind units of 2, 3, 4, 6, 8 for consistent rhythm
- Message bubbles: p-3 or p-4
- Container padding: p-6 or p-8
- Message gaps: space-y-3 or space-y-4
- Input area: p-4

**Two-Screen Architecture:**

1. **Pseudo Entry Screen:**
   - Centered card layout (max-w-md)
   - Welcoming header with app name/logo
   - Single input field with clear label
   - Primary action button
   - Simple, focused experience

2. **Chat Interface:**
   - Full viewport height with fixed header and input
   - Header: App title + online user count (h-16)
   - Messages area: Flex-grow with scroll, overflow-y-auto
   - Input area: Fixed bottom, never obscured (h-20)

## Component Library

**Message Bubbles:**
- User's messages: Right-aligned, rounded-2xl with subtle shadow
- Others' messages: Left-aligned, rounded-2xl
- Consistent padding: px-4 py-3
- Max-width: max-w-2xl to prevent overly wide messages
- Include pseudo above and timestamp below

**Message Structure:**
```
[Pseudo] - align with message bubble
[Message content] - comfortable line-height (1.5)
[Timestamp] - small, subtle, positioned at bottom-right
```

**Input Area:**
- Rounded-full input field with generous padding (px-6 py-3)
- Send button integrated into input (absolute positioning) or adjacent
- Auto-focus on mount
- Disabled state when pseudo not set

**User Status Indicators:**
- Small dot (w-2 h-2 rounded-full) next to online count
- Pulsing animation for active status

**System Messages:**
- Centered, italic text
- Examples: "Alice joined the chat", "Bob is typing..."
- Reduced opacity for non-intrusive presence

## Visual Differentiation

**User vs Others Messages:**
- User messages: Right-aligned with distinct treatment
- Others messages: Left-aligned with pseudo prominently displayed
- Clear visual separation through alignment and spacing

**Message Grouping:**
- Consecutive messages from same user within 2 minutes: Reduced spacing (space-y-1)
- Different users or time gap: Standard spacing (space-y-4)

**Real-Time Feedback:**
- Smooth scroll animation to newest message
- Subtle fade-in animation for incoming messages (duration-200)
- "Typing..." indicator with animated ellipsis

## Accessibility

- High contrast text for all message content
- Clear focus states on input field (ring-2)
- Keyboard navigation support (Enter to send)
- Screen reader friendly labels for all interactive elements

## Images

**No hero images required.** This is a utility application focused on real-time communication.

**Optional decorative elements:**
- Simple icon or logo in header
- Empty state illustration when no messages ("Start the conversation!")

## Key Implementation Notes

- Messages container: Auto-scroll to bottom on new message
- Input field: Clear after send, maintain focus
- Responsive: Single column layout on all viewports
- No distracting animations beyond subtle message entrance
- Timestamp format: "HH:MM" or relative time ("2m ago")