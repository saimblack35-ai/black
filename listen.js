// Black Bot Enhanced Listen System
// Developer: سايم
// Encrypted Message Handler

const chalk = require('chalk');
const moment = require('moment-timezone');

class ListenManager {
    constructor() {
        this.messageQueue = [];
        this.processingQueue = false;
        this.rateLimitMap = new Map();
        this.messageHistory = new Map();
    }

    // Enhanced message processor with queue system
    async processMessageQueue(api, handler) {
        if (this.processingQueue) return;
        
        this.processingQueue = true;
        
        while (this.messageQueue.length > 0) {
            const message = this.messageQueue.shift();
            
            try {
                // Rate limiting check
                if (this.isRateLimited(message.senderID)) {
                    console.log(chalk.yellow(`⏰ Rate limited: ${message.senderID}`));
                    continue;
                }

                // Duplicate message check
                if (this.isDuplicateMessage(message)) {
                    console.log(chalk.gray(`🔄 Duplicate message ignored`));
                    continue;
                }

                // Process message
                await handler(api, message);
                
                // Update rate limit
                this.updateRateLimit(message.senderID);
                
                // Store message history
                this.storeMessageHistory(message);

                // No delay for faster response
                // await this.delay(100);
                
            } catch (error) {
                console.error(chalk.red('Error processing message:'), error);
            }
        }
        
        this.processingQueue = false;
    }

    // Add message to queue
    queueMessage(message) {
        this.messageQueue.push(message);
    }

    // Rate limiting
    isRateLimited(userID) {
        const userRate = this.rateLimitMap.get(userID);
        if (!userRate) return false;
        
        const now = Date.now();
        const timeDiff = now - userRate.lastMessage;
        
        if (timeDiff < 200) { // 200ms minimum between messages for faster response
            userRate.violations++;
            if (userRate.violations > 5) {
                return now - userRate.lastViolation < 60000; // 1 minute cooldown
            }
        } else {
            userRate.violations = Math.max(0, userRate.violations - 1);
        }
        
        return false;
    }

    updateRateLimit(userID) {
        const now = Date.now();
        const userRate = this.rateLimitMap.get(userID) || {
            violations: 0,
            lastMessage: 0,
            lastViolation: 0
        };
        
        userRate.lastMessage = now;
        if (userRate.violations > 5) {
            userRate.lastViolation = now;
        }
        
        this.rateLimitMap.set(userID, userRate);
    }

    // Duplicate message detection
    isDuplicateMessage(message) {
        const key = `${message.senderID}_${message.threadID}`;
        const history = this.messageHistory.get(key);
        
        if (!history) return false;
        
        const now = Date.now();
        return history.body === message.body && (now - history.timestamp) < 2000;
    }

    storeMessageHistory(message) {
        const key = `${message.senderID}_${message.threadID}`;
        this.messageHistory.set(key, {
            body: message.body,
            timestamp: Date.now()
        });
        
        // Clean old history entries
        setTimeout(() => {
            this.messageHistory.delete(key);
        }, 10000);
    }

    // Enhanced listen function with error recovery
    enhancedListen(api, messageHandler) {
        let reconnectAttempts = 0;
        const maxReconnects = 5;
        
        const startListening = () => {
            try {
                api.listenMqtt((error, message) => {
                    if (error) {
                        console.error(chalk.red('Listen error:'), error);
                        
                        // Auto-reconnect logic
                        if (reconnectAttempts < maxReconnects) {
                            reconnectAttempts++;
                            console.log(chalk.yellow(`🔄 Attempting reconnection ${reconnectAttempts}/${maxReconnects}...`));
                            
                            setTimeout(() => {
                                startListening();
                            }, reconnectAttempts * 2000);
                        } else {
                            console.error(chalk.red('❌ Max reconnection attempts reached'));
                            process.exit(1);
                        }
                        return;
                    }

                    // Reset reconnect counter on successful message
                    reconnectAttempts = 0;

                    // Add to processing queue
                    this.queueMessage(message);
                    
                    // Process queue
                    this.processMessageQueue(api, messageHandler);
                });
                
                console.log(chalk.green('🎧 Enhanced listener started successfully'));
                
            } catch (error) {
                console.error(chalk.red('Failed to start listener:'), error);
                throw error;
            }
        };

        startListening();
    }

    // Utility delay function
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Get queue status
    getQueueStatus() {
        return {
            queueLength: this.messageQueue.length,
            processing: this.processingQueue,
            rateLimitedUsers: this.rateLimitMap.size
        };
    }
}

module.exports = ListenManager;
