import { Component, OnInit, ViewChild } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseService } from '@self-config/services/base.service';
import { LayoutService } from '../../../services/layout.service';
import { CurrentClientEventTemplateType, DynamicObjectType, NavItem } from '@self-config/types';
import { empty, inArray, isArray, reindex } from '@self-config/utils/auxiliary';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  @ViewChild(NavbarComponent) navbarComponent?: NavbarComponent;
  selectedPageTemplateData: any;
  navItems: NavItem[] = [];
  currentClientEventTemplate: CurrentClientEventTemplateType = {} as CurrentClientEventTemplateType;
  subNavItems: NavItem[] = [];
  showNavbar: Observable<boolean> = new Observable<boolean>();
  available_template_nav_items: string[] = ['homepage', 'agenda', 'speakers', 'attendees', 'partners', 'content', 'event_app', 'external_link'];
  
  constructor(
    private baseService: BaseService,
    private layoutService: LayoutService
  ) {}

  async ngOnInit(): Promise<void> {
    await this.buildTemplateData();
  }

  async buildTemplateData() {
    this.selectedPageTemplateData = await this.baseService.selectedPageTemplateData();
    this.currentClientEventTemplate = await this.baseService.currentClientEventTemplate();
    this.showNavbar = this.layoutService.showNavbar;

    const generalTemplate = !empty(this.selectedPageTemplateData) && !empty(this.selectedPageTemplateData.general) ? this.selectedPageTemplateData.general : null;
    const navItems = !empty(generalTemplate) && !empty(generalTemplate['nav_items']) ? generalTemplate['nav_items'] : {};
    const sub_nav_items = !empty(generalTemplate) && !empty(generalTemplate['sub_nav_items']) ? generalTemplate['sub_nav_items'] : {};
    const site_pages = !empty(this.currentClientEventTemplate) && !empty(this.currentClientEventTemplate.site_pages) ? this.currentClientEventTemplate.site_pages : [];
    let homePageSubNavItems: any = [];
    if (!empty(site_pages)) {
      homePageSubNavItems = site_pages.find(site => site.slug == 'homepage')!.sub_nav_items;
    }
    if (!empty(site_pages) && !empty(navItems)) {
      const ordered_navs = this.sortNavArray(site_pages, 'order');
      this.navItems =  this.buildNavArray(ordered_navs, navItems, false);
    }
    if (!empty(homePageSubNavItems) && !empty(sub_nav_items)) {
      this.subNavItems = this.buildNavArray(homePageSubNavItems!, sub_nav_items, true);
    }
  }

  buildNavArray(site_pages: DynamicObjectType[], navItems: NavItem, isSubNav: boolean = false) {
    const items: any = [];
    site_pages.forEach((page) => {
      if (
        !empty(page) &&
        !empty(page['slug']) &&
        ((
          !empty(this.available_template_nav_items) &&
          inArray(page['slug'], this.available_template_nav_items)
        ) ||
        isSubNav)
      ) {
        const item = navItems[page['slug']];
        const obj: any = {};
        if (!empty(item) && !empty(item['text'])) {
          const navItem =  {...navItems[page['slug']], text: item['text'] ? this.baseService.replaceUrlAndTransformHtml(item['text']): '', slug: page['slug'], url: page['url'], name: page['name']};
          obj[page['slug']] = navItem;
          items.push(navItem);
        } else if (empty(item) && !empty(page['name'])) {
          const navItem =  { slug: page['slug'], url: page['url'], name: page['name'] };
          obj[page['slug']] = navItem;
          items.push(navItem);
        }
      }
    });
    return items
  }

  sortNavArray($nav_items: Array<DynamicObjectType> = [], $sort_field = 'order'): Array<DynamicObjectType> {
    if ($nav_items && !empty($nav_items) && isArray($nav_items)) {
      $nav_items.sort((current, next) => {
        if (current && current[$sort_field] && next && next[$sort_field]) {
          if (parseInt(current[$sort_field]) > parseInt(next[$sort_field])) {
            return 1;
          } else {
            return -1;
          }
        }
        return 0;
      });
    }
    return $nav_items;
  }

  refreshNavbar() {
    if (this.navbarComponent) {
      this.navbarComponent.buildTemplateData();
    }
  }
}
