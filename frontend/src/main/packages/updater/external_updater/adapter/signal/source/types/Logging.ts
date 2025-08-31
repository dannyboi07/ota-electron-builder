export type LoggingFn = (msg: string, ...args: Array<unknown>) => void;
export type LoggerType = {
    // fatal: LoggingFn;
    error: LoggingFn;
    warn: LoggingFn;
    info: LoggingFn;
    // debug: LoggingFn;
    debug?: LoggingFn;
    // trace: LoggingFn;

    // child: (name: string) => LoggerType;
};
