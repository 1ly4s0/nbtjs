const { parseSync, writeSync } = require('../dist/index.js');
const fs = require('fs');
const path = require('path');

const serversPath = path.join(__dirname, '../servers.dat');
const outputPath = path.join(__dirname, '../servers_edited.dat');

try {
    if (!fs.existsSync(serversPath)) {
        console.error('servers.dat not found!');
        process.exit(1);
    }

    console.log(`Reading ${serversPath}...`);
    const buffer = fs.readFileSync(serversPath);

    // servers.dat is usually not gzipped, but the library handles it if it is.
    // However, standard servers.dat is often just raw NBT compound.
    const nbt = parseSync(buffer);

    console.log('Original NBT Structure:');
    console.log(JSON.stringify(nbt, (key, value) => {
        if (key === 'icon') return '<Base64 Icon Data Omitted>';
        if (typeof value === 'bigint') return value.toString() + 'n';
        return value;
    }, 2));

    // Modify the data
    // servers.dat structure usually: Root -> servers (List) -> [ {ip, name, ...} ]

    if (nbt.value && Array.isArray(nbt.value.servers)) {
        console.log(`\nFound ${nbt.value.servers.length} servers.`);

        // Add a new server
        console.log('Adding a new server entry...');
        nbt.value.servers.push({
            ip: "play.example.com",
            name: "Added by NBTJS",
            acceptTextures: 0 // boolean false often stored as byte 0
        });

        // Edit existing ones
        nbt.value.servers.forEach((server, index) => {
            if (server.name) {
                server.name = `[Edited] ${server.name}`;
            }
        });
    } else {
        console.log('Structure does not match standard servers.dat (Root -> servers list).');
        // If it's empty or different, we'll just add the list
        if (!nbt.value.servers) {
            nbt.value.servers = [];
            nbt.value.servers.push({
                ip: "play.example.com",
                name: "New Server List",
                acceptTextures: 0
            });
        }
    }

    console.log('\nSaving modified data to servers_edited.dat...');
    const newBuffer = writeSync(nbt, false); // servers.dat is typically uncompressed
    fs.writeFileSync(outputPath, newBuffer);
    console.log('Done!');

} catch (error) {
    console.error('Error:', error);
}
