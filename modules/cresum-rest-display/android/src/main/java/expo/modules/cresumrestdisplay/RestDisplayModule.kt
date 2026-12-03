package expo.modules.cresumrestdisplay

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.drawable.Icon
import android.net.Uri
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

private const val CHANNEL_ID = "workout-rest-countdown"
private const val NOTIFICATION_ID = 1

internal data class WorkoutNotification(
  @Field val startedAt: Double = 0.0,
  @Field val deadline: Double? = null,
  @Field val title: String = "",
  @Field val channelTitle: String? = null,
  @Field val details: String? = null,
  @Field val openUrl: String? = null,
  @Field val extendLabel: String? = null,
  @Field val extendUrl: String? = null,
  @Field val skipLabel: String? = null,
  @Field val skipUrl: String? = null,
) : Record

class RestDisplayModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("CresumRestDisplay")

    AsyncFunction("show") { deadline: Double, title: String, nextExercise: String? ->
      appContext.reactContext?.let {
        show(it, WorkoutNotification(deadline = deadline, title = title, details = nextExercise))
      }
      Unit
    }

    AsyncFunction("showWorkout") { content: WorkoutNotification ->
      appContext.reactContext?.let { show(it, content) }
      Unit
    }

    AsyncFunction("hide") {
      appContext.reactContext?.getSystemService(NotificationManager::class.java)
        ?.cancel(CHANNEL_ID, NOTIFICATION_ID)
      Unit
    }
  }

  private fun show(context: Context, content: WorkoutNotification) {
    // Older Android versions keep the existing completion alert.
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val notifications = context.getSystemService(NotificationManager::class.java) ?: return
    val now = System.currentTimeMillis()
    val deadline = content.deadline?.toLong()
    val remaining = deadline?.minus(now)
    if ((remaining != null && remaining <= 0) || !notifications.areNotificationsEnabled()) {
      notifications.cancel(CHANNEL_ID, NOTIFICATION_ID)
      return
    }
    notifications.createNotificationChannel(
      NotificationChannel(CHANNEL_ID, content.channelTitle ?: content.title, NotificationManager.IMPORTANCE_LOW).apply {
        setSound(null, null)
        enableVibration(false)
        setShowBadge(false)
        lockscreenVisibility = Notification.VISIBILITY_PRIVATE
      }
    )
    val openApp = openWorkout(context, content.openUrl, 0)
    fun timer() = Notification.Builder(context, CHANNEL_ID)
      .setContentTitle(content.title)
      .setSmallIcon(R.drawable.cresum_rest_timer)
      .setContentIntent(openApp)
      .setWhen(deadline ?: content.startedAt.toLong().coerceAtMost(now))
      .setShowWhen(true)
      .setUsesChronometer(true)
      .setChronometerCountDown(deadline != null)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .apply { if (remaining != null) setTimeoutAfter(remaining) }
    val notification = timer()
      .setVisibility(Notification.VISIBILITY_PRIVATE)
      .setPublicVersion(timer().setVisibility(Notification.VISIBILITY_PUBLIC).build())
    content.details?.let { details ->
      notification
        .setContentText(details)
        .setStyle(Notification.BigTextStyle().bigText(details))
    }
    fun addAction(label: String?, url: String?, requestCode: Int) {
      if (label == null || url == null) return
      val action = openWorkout(context, url, requestCode) ?: return
      val icon = Icon.createWithResource(context, R.drawable.cresum_rest_timer)
      notification.addAction(Notification.Action.Builder(icon, label, action).build())
    }
    if (deadline != null) {
      addAction(content.extendLabel, content.extendUrl, 1)
      addAction(content.skipLabel, content.skipUrl, 2)
    }
    notifications.notify(CHANNEL_ID, NOTIFICATION_ID, notification.build())
  }

  private fun openWorkout(context: Context, url: String?, requestCode: Int): PendingIntent? {
    val launch = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return null
    if (url != null) {
      launch.action = Intent.ACTION_VIEW
      launch.data = Uri.parse(url)
      launch.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    }
    return PendingIntent.getActivity(
      context, requestCode, launch, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
  }
}
