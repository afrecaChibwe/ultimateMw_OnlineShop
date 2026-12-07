import { Inngest } from "inngest";

// Create a client to send and receive events
const inngest = new Inngest({
    id: "ultimatemw"
});

// Support both `import inngest from` and `import { inngest } from`
export { inngest };
export default inngest;
