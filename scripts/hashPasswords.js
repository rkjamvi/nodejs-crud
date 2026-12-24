// Converts plain text admin passwords to bcrypt hashes.
// Run once after importing the database. Already hashed rows are skipped, so it is safe to run again.
const bcrypt = require('bcryptjs');
const db = require('../common/dbcon').promise();

const isHashed = (password) => /^\$2[aby]\$\d{2}\$.{53}$/.test(password);

const run = async () => {
    await db.query("alter table admin modify password varchar(255) not null default ''");
    const [rows] = await db.query("select idadmin,password from admin");
    let count = 0;
    for(const row of rows){
        if(isHashed(row.password)) continue;
        const hash = await bcrypt.hash(row.password,10);
        await db.query("update admin set password=? where idadmin=?",[hash,row.idadmin]);
        count++;
    }
    console.log(`${count} password(s) hashed, ${rows.length-count} already hashed.`);
}

run().catch((err)=>{
    console.error('Could not hash passwords:',err.message);
    process.exitCode = 1;
}).finally(()=>db.end());
