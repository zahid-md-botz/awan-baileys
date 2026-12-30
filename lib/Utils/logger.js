import P from 'pino';
export default P({ level: 'silent', timestamp: () => `,"time":"${new Date().toJSON()}"` });
//# sourceMappingURL=logger.js.map