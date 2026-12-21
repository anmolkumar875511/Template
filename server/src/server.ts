import { createServer } from 'node:http';
import 'dotenv/config';

async function main() {
    const server = createServer();

    server.listen(process.env.PORT, () => {
        console.log(`Server is running at http://127.0.0.1:${process.env.PORT} [${process.env.NODE_ENV}]`);
    });
}

main()
