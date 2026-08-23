const http = require('http'); 
const payload = JSON.stringify({ 
  query: 'mutation UpdateAvatar($input: UpdateAvatarInput!) { updateAvatar(input: $input) { id avatarUrl } }', 
  variables: { 
    input: { 
      base64Image: 'x'.repeat(20000000), 
      mimeType: 'image/jpeg' 
    } 
  } 
}); 
const req = http.request('http://127.0.0.1:3000/graphql', { 
  method: 'POST', 
  headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } 
}, res => { 
  console.log('STATUS:', res.statusCode); 
  let body = '';
  res.on('data', d => body += d.toString()); 
  res.on('end', () => console.log('BODY:', body));
}); 
req.write(payload); 
req.end();
