package com.pomozen.app.modules

import android.content.Context
import android.media.AudioAttributes
import android.os.Build
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import com.lynx.jsbridge.LynxMethod
import com.lynx.jsbridge.LynxModule

class HapticsModule(context: Context) : LynxModule(context) {
    private val vibrator: Vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        val manager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
        manager.defaultVibrator
    } else {
        @Suppress("DEPRECATION")
        context.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
    }

    @LynxMethod
    fun impact(style: String?) {
        try {
            if (!vibrator.hasVibrator()) return
            val isHeavy = style == "heavy"
            val ms = if (isHeavy) 55L else 25L

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                val effect = buildEffect(isHeavy, ms)
                val attrs = VibrationAttributes.Builder()
                    .setUsage(VibrationAttributes.USAGE_TOUCH)
                    .build()
                vibrator.vibrate(effect, attrs)
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val effect = buildEffect(isHeavy, ms)
                val audioAttrs = AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build()
                @Suppress("DEPRECATION")
                vibrator.vibrate(effect, audioAttrs)
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(ms)
            }
        } catch (_: Throwable) {
            // Ignore vibration failures on unsupported devices
        }
    }

    private fun buildEffect(isHeavy: Boolean, fallbackMs: Long): VibrationEffect {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val effectId = if (isHeavy) {
                VibrationEffect.EFFECT_HEAVY_CLICK
            } else {
                VibrationEffect.EFFECT_CLICK
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                val support = vibrator.areAllEffectsSupported(effectId)
                if (support == Vibrator.VIBRATION_EFFECT_SUPPORT_YES) {
                    return VibrationEffect.createPredefined(effectId)
                }
            } else {
                return VibrationEffect.createPredefined(effectId)
            }
        }
        return VibrationEffect.createOneShot(fallbackMs, 255)
    }
}
