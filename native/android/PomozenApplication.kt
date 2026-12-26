package com.pomozen.app

import android.app.Application
import com.lynx.tasm.LynxEnv
import com.pomozen.app.modules.AudioModule
import com.pomozen.app.modules.HapticsModule

class PomozenApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        LynxEnv.inst().init(this, null, null, null)
        LynxEnv.inst().registerModule("AudioModule", AudioModule::class.java)
        LynxEnv.inst().registerModule("HapticsModule", HapticsModule::class.java)
    }
}
