# Email Capture Feature - User Guide

## 🎯 Overview

Your chatbot now captures user emails **before** they can start chatting. The email is:
- ✅ Stored in browser's `localStorage` (no database needed)
- ✅ Sent to backend APIs for processing
- ✅ Available for personalization and analytics
- ✅ Persistent across page refreshes
- ✅ Can be changed/cleared by the user

---

## 🎨 User Experience Flow

### **First Visit:**

```
User visits website
       │
       ▼
┌──────────────────────────────┐
│  📧 Email Modal appears      │
│                              │
│  "Welcome to Ads.AI"         │
│  [Enter your email...]       │
│  [Start Chatting]            │
└──────────────────────────────┘
       │
  User enters email
       │
       ▼
Email stored in localStorage
       │
       ▼
Modal closes → Chat interface appears
```

### **Return Visit:**

```
User visits website
       │
       ▼
Check localStorage for email
       │
       ├─ Email found? 
       │  └─> Skip modal, show chat directly
       │
       └─ No email?
          └─> Show email modal
```

### **Change Email:**

```
User clicks email badge in header
       │
       ▼
localStorage cleared
       │
       ▼
Chat history cleared
       │
       ▼
Email modal appears again
```

---

## 🔧 Technical Implementation

### **Frontend (`app/page.tsx`)**

#### **State Management:**

```typescript
const [userEmail, setUserEmail] = useState<string | null>(null);
const [emailInput, setEmailInput] = useState('');
const [showEmailModal, setShowEmailModal] = useState(true);
```

#### **Check for Stored Email on Mount:**

```typescript
useEffect(() => {
  const storedEmail = localStorage.getItem('userEmail');
  if (storedEmail) {
    setUserEmail(storedEmail);
    setShowEmailModal(false);
  }
}, []);
```

#### **Email Validation & Storage:**

```typescript
const handleEmailSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  
  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(emailInput)) {
    alert('Please enter a valid email address');
    return;
  }

  // Store in localStorage
  localStorage.setItem('userEmail', emailInput);
  setUserEmail(emailInput);
  setShowEmailModal(false);
};
```

#### **Clear Email (for testing/reset):**

```typescript
const handleClearEmail = () => {
  localStorage.removeItem('userEmail');
  setUserEmail(null);
  setShowEmailModal(true);
  setMessages([]); // Clear chat history
};
```

---

### **Backend APIs**

Both APIs now receive the email:

#### **`/api/chat/route.ts`:**

```typescript
const { messages, userEmail } = await request.json();
console.log('User email:', userEmail);

// TODO: Use userEmail for:
// - User tracking
// - Analytics
// - Custom responses based on user history
// - Email notifications
```

#### **`/api/external-ai/route.ts`:**

```typescript
const { prompt, userEmail } = await request.json();
console.log('User email:', userEmail);

// Send to MCP server for personalized recommendations
body: JSON.stringify({
  query: prompt,
  userEmail: userEmail,  // MCP can use this for personalization
})
```

---

## 💡 Use Cases for Email

### **1. Personalized Recommendations**

```typescript
// In your MCP server
if (userEmail) {
  // Get user's history from database
  const userHistory = await getUserHistory(userEmail);
  
  // Recommend products based on past interactions
  const recommendations = getPersonalizedProducts(query, userHistory);
}
```

### **2. User Analytics**

```typescript
// Track user behavior
await analytics.track({
  email: userEmail,
  event: 'chat_message',
  query: prompt,
  timestamp: new Date()
});
```

### **3. Email Notifications**

```typescript
// Send follow-up emails
await sendEmail({
  to: userEmail,
  subject: 'Product recommendations from your chat',
  body: `Based on your interest in ${query}, here are more options...`
});
```

### **4. Save Conversations**

```typescript
// Store chat history per user
await saveConversation({
  userEmail: userEmail,
  messages: messages,
  timestamp: new Date()
});
```

### **5. Lead Generation**

```typescript
// Add to CRM or mailing list
await addToMailingList({
  email: userEmail,
  source: 'chatbot',
  interests: extractedTopics
});
```

---

## 🎨 UI Components

### **Email Modal:**

- Full-screen overlay with backdrop blur
- Centered card with gradient icon
- Email input with validation
- "Start Chatting" button
- Privacy note at bottom

### **Header Email Badge:**

- Shows current user's email
- Truncates long emails (max 150px)
- Click to clear and re-enter email
- Hover shows "Click to change email" tooltip

---

## 🔒 Privacy & Storage

### **localStorage:**

```javascript
// Store email
localStorage.setItem('userEmail', 'user@example.com');

// Retrieve email
const email = localStorage.getItem('userEmail');

// Remove email
localStorage.removeItem('userEmail');
```

### **Persistence:**

- ✅ Survives page refresh
- ✅ Survives browser restart
- ❌ Cleared when user clears browser data
- ❌ Cleared when user clicks "change email"
- ❌ Not shared between different browsers/devices

### **Security:**

- Email is stored **client-side only**
- Sent to backend only during API calls
- No automatic database storage (you control this)
- No password or sensitive data stored

---

## 🧪 Testing

### **Test New User Flow:**

1. Open browser in incognito/private mode
2. Visit `http://localhost:3000`
3. Should see email modal
4. Enter email and click "Start Chatting"
5. Should see chat interface

### **Test Returning User:**

1. After entering email, refresh page
2. Should skip modal and go directly to chat
3. Check header - email badge should show your email

### **Test Email Change:**

1. Click email badge in header
2. Should clear email and show modal again
3. Chat history should be cleared

### **Test Email in Backend:**

1. Open browser console → Network tab
2. Send a chat message
3. Check request payload for `/api/chat`
4. Should see `{ messages: [...], userEmail: "..." }`

---

## 🎨 Customization

### **Change Modal Design:**

Edit `app/page.tsx` (lines 167-213):

```typescript
{showEmailModal && (
  <div className="fixed inset-0 bg-black/50 ...">
    {/* Customize modal content here */}
  </div>
)}
```

### **Add Additional Fields:**

```typescript
const [userName, setUserName] = useState('');

<input
  type="text"
  value={userName}
  onChange={(e) => setUserName(e.target.value)}
  placeholder="Your name"
/>
```

### **Change Email Validation:**

```typescript
// Stricter validation
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Or use a library
import validator from 'validator';
if (!validator.isEmail(emailInput)) {
  alert('Invalid email');
}
```

### **Skip Email Modal (for testing):**

Temporarily disable:

```typescript
// const [showEmailModal, setShowEmailModal] = useState(true);
const [showEmailModal, setShowEmailModal] = useState(false); // Always skip
```

---

## 📊 Example Console Logs

### **Backend Logs (Terminal):**

```bash
Received messages: [{ role: 'user', content: 'Show me SUVs' }]
User email: john.doe@example.com
MCP Server request for prompt: Show me SUVs
User email: john.doe@example.com
```

### **Frontend Logs (Browser Console):**

```bash
Email stored: john.doe@example.com
Calling /api/chat with email: john.doe@example.com
MCP Server not available: TypeError: Failed to fetch
```

---

## 🚀 Future Enhancements

### **Option 1: Optional Email (Skip Button)**

```typescript
<button onClick={() => setShowEmailModal(false)}>
  Skip for now
</button>
```

### **Option 2: Email Verification**

```typescript
// Send verification code
await sendVerificationEmail(emailInput);

// Verify code before storing
if (await verifyCode(emailInput, code)) {
  localStorage.setItem('userEmail', emailInput);
}
```

### **Option 3: Social Login**

```typescript
// Google Sign-In
<button onClick={handleGoogleLogin}>
  Sign in with Google
</button>
```

### **Option 4: Remember Me Checkbox**

```typescript
const [rememberMe, setRememberMe] = useState(true);

if (rememberMe) {
  localStorage.setItem('userEmail', emailInput);
} else {
  sessionStorage.setItem('userEmail', emailInput); // Cleared on tab close
}
```

---

## 🐛 Troubleshooting

### **Modal keeps appearing:**

- Check browser console for errors
- Verify `localStorage` is enabled
- Check if running in incognito mode (localStorage may be disabled)

### **Email not sent to backend:**

- Check Network tab in browser dev tools
- Look for `userEmail` in request payload
- Verify both APIs are receiving the email

### **Can't change email:**

- Click the email badge in header
- Or manually clear: `localStorage.removeItem('userEmail')`

---

## ✅ Summary

✅ **Email modal** appears on first visit  
✅ **Email stored** in localStorage (no database)  
✅ **Email sent** to both backend APIs  
✅ **Email persistent** across page refreshes  
✅ **Email changeable** via header badge  
✅ **Ready for** personalization, analytics, and more  

**Your chatbot now captures user emails and is ready for advanced processing!** 🎉
