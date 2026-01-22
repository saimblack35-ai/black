// Black Bot Enhanced Logging System
// Developer: سايم
// Encrypted & Secure Logging

const fs = require('fs');
const path = require('path');
// Removed chalk dependency to avoid ES module conflicts
const moment = require('moment-timezone');

class Logger {
    constructor() {
        this.logDir = path.join(__dirname, 'logs');
        this.createLogDirectory();
        this.currentLogFile = this.generateLogFileName();
    }

    createLogDirectory() {
        if (!fs.existsSync(this.logDir)) {
            fs.mkdirSync(this.logDir, { recursive: true });
        }
    }

    generateLogFileName() {
        const date = moment().format('YYYY-MM-DD');
        return path.join(this.logDir, `blackbot_${date}.log`);
    }

    getCurrentTime() {
        return moment().tz('Asia/Damascus').format('YYYY-MM-DD HH:mm:ss');
    }

    formatMessage(level, message, data = null) {
        const timestamp = this.getCurrentTime();
        const processId = process.pid;
        
        let logEntry = `[${timestamp}] [PID:${processId}] [${level.toUpperCase()}] ${message}`;
        
        if (data) {
            logEntry += ` | Data: ${JSON.stringify(data)}`;
        }
        
        return logEntry;
    }

    writeToFile(message) {
        try {
            // Check if we need a new log file (new day)
            const newLogFile = this.generateLogFileName();
            if (newLogFile !== this.currentLogFile) {
                this.currentLogFile = newLogFile;
            }

            fs.appendFileSync(this.currentLogFile, message + '\n');
        } catch (error) {
            console.error('❌ Failed to write to log file:', error);
        }
    }

    // Success messages
    success(message, data = null) {
        const formatted = this.formatMessage('SUCCESS', message, data);
        console.log('✅ ' + message);
        this.writeToFile(formatted);
    }

    // Info messages
    info(message, data = null) {
        const formatted = this.formatMessage('INFO', message, data);
        console.log('ℹ️  ' + message);
        this.writeToFile(formatted);
    }

    // Warning messages
    warn(message, data = null) {
        const formatted = this.formatMessage('WARN', message, data);
        console.log('⚠️  ' + message);
        this.writeToFile(formatted);
    }

    // Error messages
    error(message, error = null) {
        const errorData = error ? {
            message: error.message,
            stack: error.stack,
            name: error.name
        } : null;

        const formatted = this.formatMessage('ERROR', message, errorData);
        console.log('❌ ' + message);
        if (error) {
            console.error(error.stack || error);
        }
        this.writeToFile(formatted);
    }

    // Debug messages (only in development)
    debug(message, data = null) {
        if (process.env.NODE_ENV === 'development') {
            const formatted = this.formatMessage('DEBUG', message, data);
            console.log('🐛 ' + message);
            this.writeToFile(formatted);
        }
    }

    // Command execution logs
    command(userID, command, threadID, success = true) {
        const message = `Command ${command} executed by ${userID} in ${threadID}`;
        const level = success ? 'COMMAND_SUCCESS' : 'COMMAND_FAILED';
        const formatted = this.formatMessage(level, message, { userID, command, threadID });
        
        const emoji = success ? '⚡' : '💥';
        console.log(`${emoji} ${message}`);
        this.writeToFile(formatted);
    }

    // System performance logs
    performance(metric, value, unit = '') {
        const message = `Performance metric: ${metric} = ${value}${unit}`;
        const formatted = this.formatMessage('PERFORMANCE', message);
        console.log('📊 ' + message);
        this.writeToFile(formatted);
    }

    // Security logs
    security(event, details = null) {
        const message = `Security event: ${event}`;
        const formatted = this.formatMessage('SECURITY', message, details);
        console.log('🛡️  ' + message);
        this.writeToFile(formatted);
    }

    // Clean old log files (keep last 30 days)
    cleanOldLogs() {
        try {
            const files = fs.readdirSync(this.logDir);
            const cutoffDate = moment().subtract(30, 'days');

            files.forEach(file => {
                if (file.startsWith('blackbot_') && file.endsWith('.log')) {
                    const filePath = path.join(this.logDir, file);
                    const stats = fs.statSync(filePath);
                    const fileDate = moment(stats.birthtime);

                    if (fileDate.isBefore(cutoffDate)) {
                        fs.unlinkSync(filePath);
                        this.info(`Deleted old log file: ${file}`);
                    }
                }
            });
        } catch (error) {
            this.error('Failed to clean old logs', error);
        }
    }

    // Get log statistics
    getLogStats() {
        try {
            const files = fs.readdirSync(this.logDir);
            const logFiles = files.filter(f => f.startsWith('blackbot_') && f.endsWith('.log'));
            
            let totalSize = 0;
            logFiles.forEach(file => {
                const filePath = path.join(this.logDir, file);
                const stats = fs.statSync(filePath);
                totalSize += stats.size;
            });

            return {
                fileCount: logFiles.length,
                totalSize: Math.round(totalSize / 1024) + ' KB',
                currentLogFile: path.basename(this.currentLogFile)
            };
        } catch (error) {
            this.error('Failed to get log stats', error);
            return null;
        }
    }

    // Initialize logger with startup message
    initialize() {
        this.cleanOldLogs();
        this.success('🚀 Black Bot Logger initialized');
        this.info(`📝 Logging to: ${this.currentLogFile}`);
        
        const stats = this.getLogStats();
        if (stats) {
            this.info(`📊 Log stats: ${stats.fileCount} files, ${stats.totalSize}`);
        }
    }
}

// Create and export singleton instance
const logger = new Logger();
logger.initialize();

module.exports = logger;
