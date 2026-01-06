import {UnavailableComponent} from "../shared-platform-components/unavailable/unavailable.component";
import  {empty, isString} from '@self-config/utils/auxiliary'
import { DynamicObjectType } from "@self-config/types";

const appComponents: DynamicObjectType = {
  nfl_generic_template: {},
  nfl_generic_app_only_template: {
    UnavailableComponent
  }

}

export const platformComponents = (name: string, template_identifier: string) => {
  if(name && typeof isString(name) && !empty(name)) {
    if (
      template_identifier
      && isString(template_identifier)
      && !empty(template_identifier) && appComponents[template_identifier]
      && appComponents[template_identifier][name]
    ) {
      return appComponents[template_identifier][name];
    }
  }
  return null;
}

