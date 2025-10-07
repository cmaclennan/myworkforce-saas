// Test script to check if global auth state is working
// This will help debug the issue

console.log('Testing global auth state...');

// Check if globalAuthState exists
if (typeof globalAuthState !== 'undefined') {
  console.log('✅ globalAuthState exists:', globalAuthState);
} else {
  console.log('❌ globalAuthState not found');
}

// Check if authListeners exists
if (typeof authListeners !== 'undefined') {
  console.log('✅ authListeners exists, count:', authListeners.size);
} else {
  console.log('❌ authListeners not found');
}

// Check if useAuth hook is being called multiple times
let useAuthCallCount = 0;
const originalUseAuth = window.useAuth;
if (originalUseAuth) {
  window.useAuth = function() {
    useAuthCallCount++;
    console.log(`🔍 useAuth called ${useAuthCallCount} times`);
    return originalUseAuth.apply(this, arguments);
  };
}

