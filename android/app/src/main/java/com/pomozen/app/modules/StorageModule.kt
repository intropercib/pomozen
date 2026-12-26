package com.pomozen.app.modules

import android.content.Context
import com.lynx.jsbridge.LynxMethod
import com.lynx.jsbridge.LynxModule

class StorageModule(context: Context) : LynxModule(context) {
    private val prefs = context.getSharedPreferences("pomozen_storage", Context.MODE_PRIVATE)

    @LynxMethod
    fun getItem(key: String): String? {
        return prefs.getString(key, null)
    }

    @LynxMethod
    fun setItem(key: String, value: String) {
        prefs.edit().putString(key, value).apply()
    }

    @LynxMethod
    fun removeItem(key: String) {
        prefs.edit().remove(key).apply()
    }
}
