package com.pomozen.app.modules

import android.content.Context
import android.media.MediaPlayer
import android.os.Handler
import android.os.Looper
import com.lynx.jsbridge.LynxMethod
import com.lynx.jsbridge.LynxModule
import com.lynx.react.bridge.ReadableMap
import kotlin.math.min

class AudioModule(private val ctx: Context) : LynxModule(ctx) {
    private val mainHandler = Handler(Looper.getMainLooper())
    private var activePlayer: MediaPlayer? = null
    private var nextPlayer: MediaPlayer? = null
    private var currentAssetPath: String? = null
    private var currentVolume = 0.6f
    private var isPlaying = false
    private var isCrossfading = false
    private var crossfadeStartMs = 0L
    private var crossfadeDurationMs = 800L

    private val loopRunnable = object : Runnable {
        override fun run() {
            if (!isPlaying) return
            val active = activePlayer ?: return

            try {
                val duration = active.duration
                val position = active.currentPosition

                if (!isCrossfading && duration > 0) {
                    val fadeMs = min(1000L, (duration / 4).toLong()).coerceAtLeast(200L)
                    if (position >= duration - fadeMs) {
                        startCrossfade(fadeMs)
                    }
                } else if (isCrossfading) {
                    updateCrossfade()
                }
            } catch (_: Throwable) {
                // Ignore transient MediaPlayer state errors
            }

            if (isPlaying) {
                mainHandler.postDelayed(this, 40L)
            }
        }
    }

    @LynxMethod
    fun playLoop(options: ReadableMap) {
        val assetPath = options.getString("assetPath") ?: return
        val volume = options.getDouble("volume").toFloat().coerceIn(0f, 1f)

        mainHandler.post {
            releasePlayers()
            currentAssetPath = assetPath
            currentVolume = volume
            isCrossfading = false

            val first = createPreparedPlayer(assetPath, currentVolume) ?: return@post
            val second = createPreparedPlayer(assetPath, 0f)

            activePlayer = first
            nextPlayer = second
            isPlaying = true
            first.start()
            mainHandler.postDelayed(loopRunnable, 40L)
        }
    }

    @LynxMethod
    fun setVolume(volume: Double) {
        val clamped = volume.toFloat().coerceIn(0f, 1f)
        mainHandler.post {
            currentVolume = clamped
            if (!isCrossfading) {
                try {
                    activePlayer?.setVolume(currentVolume, currentVolume)
                } catch (_: Throwable) {
                }
            }
        }
    }

    @LynxMethod
    fun pause() {
        mainHandler.post {
            isPlaying = false
            isCrossfading = false
            mainHandler.removeCallbacks(loopRunnable)
            try {
                activePlayer?.pause()
            } catch (_: Throwable) {
            }
            try {
                if (nextPlayer?.isPlaying == true) {
                    nextPlayer?.pause()
                }
            } catch (_: Throwable) {
            }
        }
    }

    private fun createPreparedPlayer(assetPath: String, volume: Float): MediaPlayer? {
        return try {
            val afd = ctx.assets.openFd(assetPath)
            MediaPlayer().apply {
                setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
                afd.close()
                isLooping = false
                setVolume(volume, volume)
                prepare()
            }
        } catch (_: Throwable) {
            null
        }
    }

    private fun startCrossfade(fadeMs: Long) {
        val next = nextPlayer ?: return
        isCrossfading = true
        crossfadeDurationMs = fadeMs
        crossfadeStartMs = System.currentTimeMillis()
        try {
            next.seekTo(0)
            next.setVolume(0f, 0f)
            next.start()
        } catch (_: Throwable) {
            isCrossfading = false
        }
    }

    private fun updateCrossfade() {
        val active = activePlayer
        val next = nextPlayer
        if (active == null || next == null) {
            isCrossfading = false
            return
        }

        val elapsed = System.currentTimeMillis() - crossfadeStartMs
        val progress = (elapsed.toFloat() / crossfadeDurationMs.toFloat()).coerceIn(0f, 1f)

        val nextVol = currentVolume * progress
        val activeVol = currentVolume * (1f - progress)

        try {
            next.setVolume(nextVol, nextVol)
            active.setVolume(activeVol, activeVol)
        } catch (_: Throwable) {
        }

        if (progress >= 1f) {
            isCrossfading = false
            try {
                active.stop()
            } catch (_: Throwable) {
            }
            try {
                active.release()
            } catch (_: Throwable) {
            }

            activePlayer = next
            nextPlayer = currentAssetPath?.let { createPreparedPlayer(it, 0f) }
        }
    }

    private fun releasePlayers() {
        isPlaying = false
        isCrossfading = false
        mainHandler.removeCallbacks(loopRunnable)
        try {
            activePlayer?.release()
        } catch (_: Throwable) {
        }
        try {
            nextPlayer?.release()
        } catch (_: Throwable) {
        }
        activePlayer = null
        nextPlayer = null
    }
}
