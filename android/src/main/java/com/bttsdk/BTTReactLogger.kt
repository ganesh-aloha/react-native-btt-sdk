package com.bttsdk

import android.util.Log
import com.bluetriangle.analytics.Logger

/**
 * Native SDK logger that still writes to Logcat (like the SDK's own AndroidLogger) and also
 * forwards each line to React Native through [onLog], with the level as "debug", "info", "warn" or "error".
 *
 * The SDK keeps the logger from the first Tracker.init for the whole process, but a JS reload creates a
 * new native module. So lines go to whatever [onLog] the latest module set, not to the module that
 * created this logger.
 */
internal class BTTReactLogger(private val minLevel: Int) : Logger() {

    override fun log(logLevel: Int, message: String) {
        log(logLevel, null, message)
    }

    override fun log(logLevel: Int, throwable: Throwable?, message: String) {
        if (logLevel < minLevel) return

        when (logLevel) {
            Log.VERBOSE -> Log.v(TAG, message, throwable)
            Log.INFO -> Log.i(TAG, message, throwable)
            Log.WARN -> Log.w(TAG, message, throwable)
            Log.ERROR -> Log.e(TAG, message, throwable)
            else -> Log.d(TAG, message, throwable)
        }

        val level = when (logLevel) {
            Log.INFO -> "info"
            Log.WARN -> "warn"
            Log.ERROR, Log.ASSERT -> "error"
            else -> "debug"
        }
        val text = if (throwable != null) "$message\n${Log.getStackTraceString(throwable)}" else message
        try {
            onLog?.invoke(level, text)
        } catch (e: Exception) {
            Log.w(TAG, "Failed to forward log to React Native", e)
        }
    }

    companion object {
        private const val TAG = "BlueTriangle"

        /** Set by the current BttSdkModule; null when logs should not go to React Native. */
        @Volatile
        var onLog: ((level: String, message: String) -> Unit)? = null
    }
}
