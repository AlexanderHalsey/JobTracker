import {
  Add01Icon,
  Alert02Icon,
  Briefcase01Icon,
  ArrowDown01Icon,
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRight01Icon,
  ArrowRightIcon,
  ArrowUp01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  ChevronDown,
  ClockAlertIcon,
  Delete02Icon,
  EyeIcon,
  FilterIcon,
  InformationCircleIcon,
  Loading03Icon,
  MoreHorizontalIcon,
  MultiplicationSignCircleIcon,
  PencilEdit02Icon,
  Search01Icon,
  Settings01Icon,
  Tick02Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { HugeiconsIconProps } from "@hugeicons/react"

const iconMap = {
  add01: Add01Icon,
  alert02: Alert02Icon,
  briefcase01: Briefcase01Icon,
  arrowDown01: ArrowDown01Icon,
  arrowDown: ArrowDownIcon,
  arrowLeft: ArrowLeftIcon,
  arrowRight01: ArrowRight01Icon,
  arrowRight: ArrowRightIcon,
  arrowUp01: ArrowUp01Icon,
  cancel01: Cancel01Icon,
  checkmarkCircle02: CheckmarkCircle02Icon,
  chevronDown: ChevronDown,
  clockAlert: ClockAlertIcon,
  delete02: Delete02Icon,
  eye: EyeIcon,
  filter: FilterIcon,
  informationCircle: InformationCircleIcon,
  loading03: Loading03Icon,
  moreHorizontal: MoreHorizontalIcon,
  multiplicationSignCircle: MultiplicationSignCircleIcon,
  pencilEdit02: PencilEdit02Icon,
  search01: Search01Icon,
  settings01: Settings01Icon,
  tick02: Tick02Icon,
  unfoldMore: UnfoldMoreIcon,
} as const

export type IconName = keyof typeof iconMap

type IconProps = Omit<HugeiconsIconProps, "icon"> & { name: IconName }

export function Icon({ name, ...props }: IconProps) {
  return <HugeiconsIcon icon={iconMap[name]} {...props} />
}
