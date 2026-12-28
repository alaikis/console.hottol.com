'use client';

// usePortalMenu — 侧边栏/首页共用的后台菜单加载（system/user/menu/list）
// 返回原始 menuList 与按 level 分组的侧边栏组（已按已知路由白名单过滤）
import { useQuery } from '@/lib/query';
import HttpPost from '@/lib/request';
import { buildPortalNavGroups } from '@/lib/portalNav';

export function usePortalMenu() {
  var query = useQuery({
    queryKey: ['portalMenu'],
    queryFn: function () {
      return HttpPost('system/user/menu/list', {});
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  var menuList =
    query.data && Array.isArray(query.data.data) ? query.data.data : [];
  var groups = menuList.length ? buildPortalNavGroups(menuList) : null;
  return {
    menuList: menuList,
    groups: groups,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

export default usePortalMenu;
