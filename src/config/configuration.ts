export default () => ({
  nats: {
    host: process.env.NATS_HOST,
    port: parseInt(process.env.NATS_PORT ?? '4222', 10),
  },
});