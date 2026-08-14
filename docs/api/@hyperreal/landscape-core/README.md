[**Landscape API**](../../README.md)

***

[Landscape API](../../README.md) / @hyperreal/landscape-core

# @hyperreal/landscape-core

## Classes

- [ConfigStorage](classes/ConfigStorage.md)
- [HttpTransport](classes/HttpTransport.md)
- [IndexedDbEventStore](classes/IndexedDbEventStore.md)
- [LandscapeClient](classes/LandscapeClient.md)
- [MemoryEventStore](classes/MemoryEventStore.md)
- [MemoryStorage](classes/MemoryStorage.md)

## Interfaces

- [ConsentState](interfaces/ConsentState.md)
- [CountryResult](interfaces/CountryResult.md)
- [Enricher](interfaces/Enricher.md)
- [EventStore](interfaces/EventStore.md)
- [LandscapeConfig](interfaces/LandscapeConfig.md)
- [LandscapeEvent](interfaces/LandscapeEvent.md)
- [LandscapeSession](interfaces/LandscapeSession.md)
- [LandscapeVisitor](interfaces/LandscapeVisitor.md)
- [Plugin](interfaces/Plugin.md)
- [PluginContext](interfaces/PluginContext.md)
- [ResolveCountryOptions](interfaces/ResolveCountryOptions.md)
- [StorageAdapter](interfaces/StorageAdapter.md)
- [Transport](interfaces/Transport.md)
- [ValidationResult](interfaces/ValidationResult.md)
- [Validator](interfaces/Validator.md)

## Type Aliases

- [AutocaptureCollectorName](type-aliases/AutocaptureCollectorName.md)
- [BrowserName](type-aliases/BrowserName.md)
- [CollectAutocaptureConfig](type-aliases/CollectAutocaptureConfig.md)
- [CollectMetadataConfig](type-aliases/CollectMetadataConfig.md)
- [CountrySource](type-aliases/CountrySource.md)
- [DeviceCategory](type-aliases/DeviceCategory.md)
- [EventProperties](type-aliases/EventProperties.md)
- [HeaderLookup](type-aliases/HeaderLookup.md)
- [MetadataCollectorName](type-aliases/MetadataCollectorName.md)
- [PathRedactor](type-aliases/PathRedactor.md)
- [WireEnvelope](type-aliases/WireEnvelope.md)

## Variables

- [AUTOCAPTURE\_COLLECTORS](variables/AUTOCAPTURE_COLLECTORS.md)
- [METADATA\_COLLECTORS](variables/METADATA_COLLECTORS.md)
- [STATIC\_CONTEXT\_KEYS](variables/STATIC_CONTEXT_KEYS.md)

## Functions

- [combineRedactors](functions/combineRedactors.md)
- [createConfigStorage](functions/createConfigStorage.md)
- [flush](functions/flush.md)
- [getCachedMetadata](functions/getCachedMetadata.md)
- [getClient](functions/getClient.md)
- [getDynamicMeta](functions/getDynamicMeta.md)
- [identify](functions/identify.md)
- [init](functions/init.md)
- [isAutocaptureEnabled](functions/isAutocaptureEnabled.md)
- [page](functions/page.md)
- [redactNumericSegments](functions/redactNumericSegments.md)
- [redactUuidSegments](functions/redactUuidSegments.md)
- [reset](functions/reset.md)
- [resetMetadataCache](functions/resetMetadataCache.md)
- [resolveCountry](functions/resolveCountry.md)
- [setConsent](functions/setConsent.md)
- [setUserProperties](functions/setUserProperties.md)
- [splitBatchContext](functions/splitBatchContext.md)
- [track](functions/track.md)
