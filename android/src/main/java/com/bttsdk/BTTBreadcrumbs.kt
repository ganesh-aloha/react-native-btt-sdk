@file:Suppress("INVISIBLE_MEMBER", "INVISIBLE_REFERENCE")
package com.bttsdk

import com.bluetriangle.analytics.Tracker
import com.bluetriangle.analytics.breadcrumbs.BreadcrumbEvent
import com.bluetriangle.analytics.breadcrumbs.BreadcrumbEvent.SystemEvent
import com.bluetriangle.analytics.breadcrumbs.BreadcrumbEvent.SystemEvent.SystemEventData
import com.bluetriangle.analytics.breadcrumbs.BreadcrumbEvent.UiLifecycle
import com.bluetriangle.analytics.breadcrumbs.BreadcrumbEvent.UiLifecycle.UiLifecycleData
import com.bluetriangle.analytics.breadcrumbs.config.BreadcrumbsFeature

/** Adds React Native events to the native SDK's breadcrumbs. */
internal object BTTBreadcrumbs {

    fun addScreenEvent(pageName: String, event: String) =
        add(BreadcrumbsFeature.UiLifecycle, UiLifecycle(UiLifecycleData(pageName, event)))

    fun addSystemEvent(eventType: String, event: String) =
        add(BreadcrumbsFeature.SystemEvent, SystemEvent(SystemEventData(eventType, event)))

    private fun add(feature: BreadcrumbsFeature, event: BreadcrumbEvent) {
        // Null while breadcrumbs are disabled
        val manager = Tracker.instance?.breadcrumbsManager ?: return
        // addEvent doesn't check the remote ignoreBreadcrumbs list
        if (feature !in manager.config.ignoredFeatures) manager.addEvent(event)
    }
}
