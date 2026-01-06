import { Pipe, PipeTransform } from '@angular/core';
import { BaseService } from '@self-config/services/base.service';
import { empty } from '@self-config/utils/auxiliary';

@Pipe({
  name: 'useCloudfrontUrl'
})
export class UseCloudfrontUrlPipe implements PipeTransform {

  constructor(private baseService: BaseService) { }

  transform(value: string): string {
    return !empty(value) ? this.baseService.replaceUrlWithCloudFrontUrl(value) : '';
  }

}
