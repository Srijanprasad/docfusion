package com.docfusion.plugin.api;

public interface PluginServiceProvider {

    String getServiceName();

    <T> T getService(Class<T> serviceClass);
}
