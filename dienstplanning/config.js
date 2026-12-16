// Dienstplanning: database. Standaard productie; met ?test in het adres de testdatabase (b66-test).
// Dit zijn de publieke sleutels (dezelfde als in app/core/env.js). De gegevens zelf zijn beschermd met een pincode.
window.DP_SUPA = /[?&]test(=|&|$)/.test(location.search)
  ? { url: 'https://whebrmytlidfzvcickdh.supabase.co', key: 'sb_publishable_LPdEmMiecZRwwuV8b0Ai5A_cKDsCzK-' }
  : { url: 'https://hktczewqpevvgxqcswov.supabase.co', key: 'sb_publishable_YmfLKfk25pED0oqoTbSYPA_LWhZIuZC' };
