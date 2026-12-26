package com.pomozen.app

import android.content.Context
import com.lynx.tasm.provider.AbsTemplateProvider
import java.io.IOException

class TemplateProvider(private val context: Context) : AbsTemplateProvider() {
    override fun loadTemplate(url: String, callback: Callback) {
        val assetName = url.removePrefix("assets://").trimStart('/')
        Thread {
            try {
                context.assets.open(assetName).use { input ->
                    callback.onSuccess(input.readBytes())
                }
            } catch (e: IOException) {
                callback.onFailed(e.message ?: "Failed to load template: $assetName")
            }
        }.start()
    }
}
