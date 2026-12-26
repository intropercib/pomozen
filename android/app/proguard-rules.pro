# Keep Lynx & native bridge modules
-keep class com.lynx.** { *; }
-keep class com.pomozen.app.modules.** { *; }
-keepclassmembers class * extends com.lynx.jsbridge.LynxModule {
    @com.lynx.jsbridge.LynxMethod <methods>;
}
-dontwarn com.google.gson.**
