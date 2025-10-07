# 🔍 **Minimal Test Approach - External Link Issue**

## **🎯 The Real Problem:**
When clicking external document links and returning to the app, navigating to other pages shows loading spinners.

## **🧪 Minimal Test Strategy:**

### **Step 1: Test Dashboard Only**
- Dashboard works (no loading spinners)
- Dashboard only uses `useAuth()` - no additional API calls
- This is the working pattern

### **Step 2: Test One Other Page**
- Pick one page (e.g., References)
- Make it work exactly like Dashboard
- No additional API calls, just use `useAuth()`

### **Step 3: Compare Working vs Non-Working**
- Dashboard: Only `useAuth()`, no `loadData()`
- Other pages: `useAuth()` + `loadData()` with additional API calls

### **Step 4: Identify the Difference**
- Is it the additional API calls in `loadData()`?
- Is it the loading state management?
- Is it the useEffect dependencies?

## **🔧 Hypothesis:**
The issue is likely that **additional API calls in `loadData()` functions are getting stuck or failing** when returning from external tabs, causing the loading state to never resolve.

## **🎯 Test Plan:**
1. **Temporarily disable all `loadData()` calls** in one page
2. **Make it work like Dashboard** (only useAuth)
3. **Test external link flow** with that page
4. **If it works**, the issue is in the additional API calls
5. **If it doesn't work**, the issue is in the useAuth system itself

## **📋 Expected Results:**
- If disabling `loadData()` fixes the issue → Problem is in additional API calls
- If disabling `loadData()` doesn't fix it → Problem is in useAuth system

This will give us the exact root cause without guessing.

