import { IPeoplePickerContext } from "@pnp/spfx-controls-react/lib/PeoplePicker";

// @pnp/spfx-controls-react v3 PeoplePicker expects IPeoplePickerContext instead of the full WebPartContext.
export const toPeoplePickerContext = (context: any): IPeoplePickerContext => ({
    absoluteUrl: context.pageContext.web.absoluteUrl,
    msGraphClientFactory: context.msGraphClientFactory,
    spHttpClient: context.spHttpClient
});
