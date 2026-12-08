const token = process.argv[2];
const [fejlec, adat, alairas] = token.split(".");
console.log(Buffer.from(fejlec, "base64url").toString());
console.log(Buffer.from(adat, "base64url").toString());
console.log(alairas);