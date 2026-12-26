package com.pomozen.app

import android.app.Application
import com.facebook.drawee.backends.pipeline.Fresco
import com.facebook.imagepipeline.core.ImagePipelineConfig
import com.facebook.imagepipeline.memory.PoolConfig
import com.facebook.imagepipeline.memory.PoolFactory
import com.lynx.service.image.LynxImageService
import com.lynx.tasm.LynxEnv
import com.lynx.tasm.service.LynxServiceCenter
import com.pomozen.app.modules.AudioModule
import com.pomozen.app.modules.HapticsModule
import com.pomozen.app.modules.StorageModule

class PomozenApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        initLynxServices()
        LynxEnv.inst().init(this, null, null, null)
        LynxEnv.inst().registerModule("AudioModule", AudioModule::class.java)
        LynxEnv.inst().registerModule("HapticsModule", HapticsModule::class.java)
        LynxEnv.inst().registerModule("StorageModule", StorageModule::class.java)
    }

    private fun initLynxServices() {
        val poolFactory = PoolFactory(PoolConfig.newBuilder().build())
        val imagePipelineConfig = ImagePipelineConfig.newBuilder(applicationContext)
            .setPoolFactory(poolFactory)
            .build()
        Fresco.initialize(applicationContext, imagePipelineConfig)
        LynxServiceCenter.inst().registerService(LynxImageService.getInstance())
    }
}
