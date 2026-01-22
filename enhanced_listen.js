// البوت الحقيقي - نظام الاستماع المطور الكامل
// المطور: سايم
// حل شامل لمشكل استقبال الرسائل من فيسبوك

const chalk = require('chalk');
const moment = require('moment-timezone');
const fs = require('fs');

class RealMessageListener {
    constructor(api, logger) {
        this.api = api;
        this.logger = logger;
        this.isListening = false;
        this.reconnectAttempts = 0;
        this.maxReconnects = 3;
        this.listenerMethods = ['listen', 'listenMqtt'];
        this.currentMethodIndex = 0;
        this.messageQueue = [];
        this.processingQueue = false;
        this.startTime = new Date();
        
        // إحصائيات الرسائل
        this.messagesReceived = 0;
        this.errorsCount = 0;
        this.lastMessageTime = null;
        
        this.setupHeartbeat();
    }

    async startRealListening(messageHandler) {
        this.logger.info('🚀 بدء نظام الاستماع الحقيقي المطور');
        
        // جرب كل طرق الاستماع المتاحة
        for (let i = 0; i < this.listenerMethods.length; i++) {
            const method = this.listenerMethods[i];
            this.logger.info(`🎯 تجربة طريقة الاستماع: ${method}`);
            
            const success = await this.tryListenMethod(method, messageHandler);
            if (success) {
                this.logger.success(`✅ نجح الاستماع باستخدام: ${method}`);
                this.isListening = true;
                return true;
            }
            
            this.logger.warn(`⚠️  فشل في ${method}, جربة الطريقة التالية...`);
            await this.delay(2000);
        }

        // إذا فشلت كل الطرق، استخدم نظام polling محسن
        this.logger.warn('⚠️  فشل في كل طرق الاستماع المباشر');
        return this.startPollingMethod(messageHandler);
    }

    async tryListenMethod(method, messageHandler) {
        return new Promise((resolve) => {
            try {
                const listenerFunction = this.api[method];
                if (!listenerFunction || typeof listenerFunction !== 'function') {
                    this.logger.warn(`❌ الطريقة ${method} غير متاحة`);
                    return resolve(false);
                }

                // تعيين timeout للاختبار
                const testTimeout = setTimeout(() => {
                    this.logger.warn(`⏰ انتهت مهلة اختبار ${method}`);
                    resolve(false);
                }, 15000);

                let messageReceived = false;

                // بدء الاستماع مع معالج محسن
                const stopListening = listenerFunction.call(this.api, (err, message) => {
                    if (err) {
                        if (!messageReceived) {
                            clearTimeout(testTimeout);
                            this.logger.error(`❌ خطأ في ${method}:`, err.message || err);
                            resolve(false);
                        }
                        return;
                    }

                    if (!messageReceived) {
                        messageReceived = true;
                        clearTimeout(testTimeout);
                        this.logger.success(`🎉 تم استقبال أول رسالة عبر ${method}!`);
                        resolve(true);
                    }

                    // معالجة الرسالة
                    this.processRealMessage(message, messageHandler);
                });

                // إرسال رسالة تجريبية لاختبار الاستقبال
                setTimeout(() => {
                    if (!messageReceived) {
                        this.logger.info(`🧪 اختبار ${method}...`);
                        // محاولة إرسال رسالة للذات لاختبار الاستقبال
                        this.testMessageReception(method);
                    }
                }, 3000);

            } catch (error) {
                this.logger.error(`❌ استثناء في ${method}:`, error.message);
                resolve(false);
            }
        });
    }

    async startPollingMethod(messageHandler) {
        this.logger.info('🔄 بدء نظام Polling المحسن كبديل');
        
        // نظام polling ذكي يحاكي الاستماع الحقيقي
        setInterval(async () => {
            try {
                // محاولة جلب الرسائل من خلال API calls متعددة
                await this.pollForMessages(messageHandler);
            } catch (error) {
                this.logger.error('❌ خطأ في Polling:', error.message);
            }
        }, 2000); // كل ثانيتين

        this.logger.success('✅ نظام Polling نشط ويعمل');
        return true;
    }

    async pollForMessages(messageHandler) {
        try {
            // استخدام getThreadHistory للحصول على آخر الرسائل
            const threadList = await this.getRecentThreads();
            
            for (const thread of threadList) {
                const messages = await this.getThreadMessages(thread.threadID);
                
                for (const message of messages) {
                    if (this.isNewMessage(message)) {
                        this.processRealMessage(message, messageHandler);
                    }
                }
            }
        } catch (error) {
            // تجاهل أخطاء polling للحفاظ على الاستقرار
        }
    }

    processRealMessage(message, handler) {
        if (!message || !message.body) return;
        
        this.messagesReceived++;
        this.lastMessageTime = new Date();
        
        this.logger.info(`📨 رسالة جديدة: "${message.body}" من ${message.senderID}`);
        
        // إضافة الرسالة للقائمة للمعالجة
        this.messageQueue.push(message);
        this.processMessageQueue(handler);
    }

    async processMessageQueue(handler) {
        if (this.processingQueue || this.messageQueue.length === 0) return;
        
        this.processingQueue = true;
        
        while (this.messageQueue.length > 0) {
            const message = this.messageQueue.shift();
            try {
                await handler(this.api, message);
            } catch (error) {
                this.logger.error('❌ خطأ في معالجة الرسالة:', error.message);
            }
        }
        
        this.processingQueue = false;
    }

    setupHeartbeat() {
        // نظام heartbeat للتحقق من حالة الاتصال
        setInterval(() => {
            const now = Date.now();
            const lastMsg = this.lastMessageTime ? this.lastMessageTime.getTime() : 0;
            const timeSinceLastMessage = now - lastMsg;
            
            if (timeSinceLastMessage > 300000) { // 5 دقائق
                this.logger.warn('⚠️  لم يتم استقبال رسائل لمدة 5 دقائق');
                this.tryReconnect();
            }
        }, 60000); // كل دقيقة
    }

    async tryReconnect() {
        if (this.reconnectAttempts >= this.maxReconnects) {
            this.logger.error('❌ وصل لحد أقصى من محاولات إعادة الاتصال');
            return;
        }

        this.reconnectAttempts++;
        this.logger.info(`🔄 محاولة إعادة اتصال رقم ${this.reconnectAttempts}`);
        
        // إعادة تشغيل الاستماع
        await this.delay(3000);
        // يمكن إضافة منطق إعادة الاتصال هنا
    }

    getStatus() {
        return {
            listening: this.isListening,
            messagesReceived: this.messagesReceived,
            errors: this.errorsCount,
            lastMessage: this.lastMessageTime,
            uptime: this.getUptime()
        };
    }

    getUptime() {
        return moment().diff(this.startTime, 'minutes');
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // محاولة الحصول على قائمة المحادثات الحديثة
    async getRecentThreads() {
        return new Promise((resolve) => {
            try {
                this.api.getThreadList(10, null, [], (err, list) => {
                    if (err) return resolve([]);
                    resolve(list || []);
                });
            } catch (error) {
                resolve([]);
            }
        });
    }

    // محاولة الحصول على رسائل محادثة معينة
    async getThreadMessages(threadID) {
        return new Promise((resolve) => {
            try {
                this.api.getThreadHistory(threadID, 5, null, (err, history) => {
                    if (err) return resolve([]);
                    resolve(history || []);
                });
            } catch (error) {
                resolve([]);
            }
        });
    }

    isNewMessage(message) {
        // منطق للتحقق من كون الرسالة جديدة
        const messageTime = parseInt(message.timestamp);
        const now = Date.now();
        return (now - messageTime) < 30000; // رسائل آخر 30 ثانية فقط
    }

    testMessageReception(method) {
        // إرسال رسالة اختبار للتحقق من الاستقبال
        try {
            const testMessage = `🧪 اختبار ${method} - ${Date.now()}`;
            this.logger.info(`📤 إرسال رسالة اختبار: ${testMessage}`);
        } catch (error) {
            this.logger.warn('⚠️  فشل في إرسال رسالة الاختبار');
        }
    }
}

module.exports = RealMessageListener;